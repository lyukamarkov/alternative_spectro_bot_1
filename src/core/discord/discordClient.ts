/**
 * Cliente Discord -- adaptador de canal para o Router.
 *
 * Recebe mensagens do Discord, normaliza para IncomingCommand e envia
 * respostas pelo proprio DiscordClient.
 */

import {
  AttachmentBuilder,
  Client,
  Events,
  GatewayIntentBits,
  type Message,
  type PartialMessage,
} from 'discord.js'
import type { Logger } from 'pino'

import { env } from '../../config/env.js'
import { isAutoSaiEnabled } from '../../modules/ai/aiSettings.js'
import { getChannelSettings } from '../channelSettings.js'
import type { IncomingCommand, MediaPayload } from '../commands.js'
import { formatForPlatform, splitDiscordMessage } from '../messageFormat.js'
import { renderMentionAliasesForDiscord } from './mentionAliases.js'
import { moderateDiscordMessage } from '../../modules/moderation/services/messageModerator.js'

export type DiscordCommandHandler = (
  command: IncomingCommand
) => void | Promise<void>

export interface DiscordTextMessage {
  guildId: string
  channelId: string
  messageId: string
  content: string
  cleanContent: string
}

export type DiscordMessageUpdateHandler = (
  message: DiscordTextMessage
) => void | Promise<void>

export type DiscordMentionTargetKind = 'user' | 'role' | 'channel'

export interface DiscordMentionTarget {
  kind: DiscordMentionTargetKind
  id: string
  name: string
}

interface DiscordClientOptions {
  logger: Logger
}

export class DiscordClient {
  readonly platform = 'discord' as const

  private readonly logger: Logger
  private readonly client: Client
  private readonly handlers: DiscordCommandHandler[] = []
  private readonly messageUpdateHandlers: DiscordMessageUpdateHandler[] = []
  private connected = false
  private eventHandlersAttached = false
  private connectPromise: Promise<void> | null = null

  constructor(options: DiscordClientOptions) {
    this.logger = options.logger.child({ module: 'discord-client' })
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
      ],
    })
  }

  onCommand(handler: DiscordCommandHandler): void {
    this.handlers.push(handler)
  }

  onMessageUpdate(handler: DiscordMessageUpdateHandler): void {
    this.messageUpdateHandlers.push(handler)
  }

  async connect(): Promise<void> {
    if (this.connected || this.client.isReady()) {
      this.connected = true
      return
    }
    if (this.connectPromise) return await this.connectPromise

    this.attachEventHandlers()
    this.connectPromise = new Promise<void>((resolve, reject) => {
      let settled = false

      const cleanUp = (): void => {
        clearTimeout(timeout)
        this.client.off(Events.ClientReady, onReady)
      }

      const settle = (fn: () => void): void => {
        if (settled) return
        settled = true
        cleanUp()
        fn()
      }

      const onReady = (readyClient: Client<true>): void => {
        settle(() => {
          this.connected = true
          this.logger.info(
            { user: readyClient.user.tag },
            'Conectado ao Discord com sucesso'
          )
          resolve()
        })
      }

      const timeout = setTimeout(() => {
        settle(() => reject(new Error('Timeout ao conectar ao Discord')))
      }, 30_000)

      this.client.once(Events.ClientReady, onReady)
      this.client.login(env.DISCORD_TOKEN).catch((err: unknown) => {
        settle(() =>
          reject(err instanceof Error ? err : new Error(String(err)))
        )
      })
    })

    try {
      await this.connectPromise
    } finally {
      this.connectPromise = null
    }
  }

  async disconnect(): Promise<void> {
    this.client.destroy()
    this.connected = false
    this.connectPromise = null
    this.logger.info('Desconectado do Discord')
  }

  private attachEventHandlers(): void {
    if (this.eventHandlersAttached) return
    this.eventHandlersAttached = true

    this.client.on(Events.MessageCreate, (message) => {
      void this.handleMessage(message)
    })
    this.client.on(Events.MessageUpdate, (_oldMessage, newMessage) => {
      void this.handleMessageUpdate(newMessage)
    })
    this.client.on(Events.Error, (err) => {
      this.logger.error({ err }, 'Erro no cliente Discord')
    })
    this.client.on(Events.ShardDisconnect, (event, shardId) => {
      this.connected = false
      this.logger.warn(
        { code: event.code, shardId },
        'Gateway Discord desconectado; discord.js vai reconectar'
      )
    })
    this.client.on(Events.ShardReconnecting, (shardId) => {
      this.logger.info({ shardId }, 'Gateway Discord reconectando')
    })
    this.client.on(Events.ShardReady, (shardId, unavailableGuilds) => {
      this.connected = true
      this.logger.info(
        { shardId, unavailableGuilds: unavailableGuilds?.size ?? 0 },
        'Gateway Discord pronto'
      )
    })
    this.client.on(Events.ShardResume, (shardId, replayedEvents) => {
      this.connected = true
      this.logger.info({ shardId, replayedEvents }, 'Gateway Discord retomado')
    })
  }

  async sendText(
    channelId: string,
    text: string,
    automated = false
  ): Promise<boolean> {
    return await this.sendTextAsync(channelId, text, automated)
  }

  async sendMedia(
    channelId: string,
    media: MediaPayload
  ): Promise<boolean> {
    if (!this.client) {
      this.logger.warn({ channelId }, 'sendMedia chamado sem conexao Discord')
      return false
    }

    try {
      const channel = await this.client.channels.fetch(channelId)
      if (!channel?.isSendable()) {
        this.logger.warn(
          { channelId },
          'Canal Discord nao permite envio de mensagens'
        )
        return false
      }

      const ext =
        media.type === 'image'
          ? 'png'
          : media.type === 'video'
            ? 'mp4'
            : media.type === 'audio'
              ? 'mp3'
              : 'bin'
      const name = media.fileName || `media-${Date.now()}.${ext}`
      const attachment = new AttachmentBuilder(media.buffer, { name })

      const renderedCaption = media.caption
        ? renderMentionAliasesForDiscord(
            formatForPlatform(media.caption, 'discord')
          )
        : undefined

      await channel.send({
        content: renderedCaption,
        files: [attachment],
      })
      return true
    } catch (err) {
      this.logger.error(
        { err, channelId, type: media.type },
        'Erro ao enviar midia no Discord'
      )
      return false
    }
  }

  /**
   * Publica um documento canônico do bot. Reaproveita as mensagens anteriores
   * quando possível, evitando criar uma nova cópia do calendário a cada edição.
   */
  async replaceTextMessages(
    channelId: string,
    text: string,
    messageIds: string[]
  ): Promise<string[] | null> {
    try {
      const channel = await this.client.channels.fetch(channelId)
      if (!channel?.isSendable() || !hasMessageManager(channel)) {
        this.logger.warn(
          { channelId },
          'Canal Discord nao permite publicar calendario'
        )
        return null
      }

      const formatted = renderMentionAliasesForDiscord(
        formatForPlatform(text, 'discord')
      )
      const chunks = splitDiscordMessage(formatted)
      const nextMessageIds: string[] = []

      for (const [index, chunk] of chunks.entries()) {
        const existingId = messageIds[index]
        if (existingId) {
          try {
            const existing = await channel.messages.fetch(existingId)
            const updated = await existing.edit({
              content: chunk,
              allowedMentions: { parse: ['users', 'roles'] },
            })
            nextMessageIds.push(updated.id)
            continue
          } catch (err) {
            this.logger.warn(
              { err, channelId, messageId: existingId },
              'Mensagem canônica ausente; criando uma nova'
            )
          }
        }

        const created = await channel.send({
          content: chunk,
          allowedMentions: { parse: ['users', 'roles'] },
        })
        nextMessageIds.push(created.id)
      }

      for (const staleId of messageIds.slice(chunks.length)) {
        try {
          const stale = await channel.messages.fetch(staleId)
          await stale.delete()
        } catch (err) {
          this.logger.warn(
            { err, channelId, messageId: staleId },
            'Nao foi possivel remover trecho antigo do calendario'
          )
        }
      }

      return nextMessageIds
    } catch (err) {
      this.logger.error(
        { err, channelId },
        'Erro ao publicar calendario no Discord'
      )
      return null
    }
  }

  async fetchTextMessage(
    channelId: string,
    messageId: string
  ): Promise<DiscordTextMessage | null> {
    try {
      const channel = await this.client.channels.fetch(channelId)
      if (!hasMessageManager(channel)) {
        this.logger.warn(
          { channelId },
          'Canal Discord nao possui mensagens buscaveis'
        )
        return null
      }

      const message = await channel.messages.fetch(messageId)
      return toDiscordTextMessage(message)
    } catch (err) {
      this.logger.error(
        { err, channelId, messageId },
        'Erro ao buscar mensagem de conteudo no Discord'
      )
      return null
    }
  }

  async resolveMentionTarget(
    kind: DiscordMentionTargetKind,
    id: string
  ): Promise<DiscordMentionTarget | null> {
    try {
      if (kind === 'channel') {
        const channel = await this.client.channels.fetch(id)
        const guildId =
          channel && 'guildId' in channel && typeof channel.guildId === 'string'
            ? channel.guildId
            : null
        if (!channel || guildId !== env.DISCORD_GUILD_ID) {
          return null
        }
        const name =
          'name' in channel && typeof channel.name === 'string'
            ? channel.name
            : id
        return { kind, id, name }
      }

      const guild = await this.client.guilds.fetch(env.DISCORD_GUILD_ID)

      if (kind === 'role') {
        const role = await guild.roles.fetch(id)
        if (!role) return null
        return { kind, id, name: role.name }
      }

      const member = await guild.members.fetch(id)
      return { kind, id, name: member.user.tag }
    } catch (err) {
      this.logger.warn(
        { err, kind, id },
        'Falha ao validar alvo de mencao Discord'
      )
      return null
    }
  }

  private async handleMessage(message: Message): Promise<void> {
    try {
      if (!message.inGuild()) return
      if (message.author.bot) return
      if (message.guildId !== env.DISCORD_GUILD_ID) return
      if (
        env.DISCORD_CHANNEL_IDS.length > 0 &&
        !env.DISCORD_CHANNEL_IDS.includes(message.channelId)
      ) {
        return
      }

      const wasModerated = await moderateDiscordMessage(message, this.logger)
      if (wasModerated) return

      const rawText = message.content ?? ''
      const hasPrefix = rawText.startsWith(env.BOT_PREFIX)
      let text = rawText
      let implicitCommand: 'sai' | undefined

      if (!hasPrefix) {
        const botId = this.client?.user?.id
        if (
          !isAutoSaiEnabled() ||
          !botId ||
          !message.mentions.users.has(botId)
        ) {
          return
        }
        text = rawText.replace(new RegExp(`<@!?${botId}>`, 'g'), '').trim()
        if (!text) return
        implicitCommand = 'sai'
      }

      const channel = getChannelSettings('discord', message.channelId)
      const roleIds =
        message.member?.roles.cache
          .map((role) => role.id)
          .filter((roleId) => roleId !== message.guildId) ?? []

      const incoming: IncomingCommand = {
        platform: 'discord',
        conversationId: message.channelId,
        guildId: message.guildId,
        conversationName: getDiscordChannelName(message),
        senderId: message.author.id,
        permissionId: message.author.id,
        permissionRoleIds: roleIds,
        senderName: message.member?.displayName || message.author.username,
        isDirectMessage: false,
        text,
        enabled: channel?.enabled ?? false,
        lang: channel?.language ?? 'us',
        implicitCommand,
        reply: (replyText: string) => {
          void this.sendText(message.channelId, replyText).catch(
            (err: unknown) => {
              this.logger.error(
                { err, channelId: message.channelId },
                'Erro ao responder Discord'
              )
            }
          )
        },
        replyMedia: async (media: MediaPayload) => {
          try {
            return await this.sendMedia(message.channelId, media)
          } catch (err) {
            this.logger.error(
              { err, channelId: message.channelId, type: media.type },
              'Erro ao responder midia Discord'
            )
            return false
          }
        },
      }

      for (const handler of this.handlers) {
        await handler(incoming)
      }
    } catch (err) {
      this.logger.error({ err }, 'Erro ao processar mensagem Discord')
    }
  }

  private async handleMessageUpdate(
    message: Message | PartialMessage
  ): Promise<void> {
    try {
      const fetched = message.partial ? await message.fetch() : message
      const normalized = toDiscordTextMessage(fetched)
      if (!normalized) return
      if (normalized.guildId !== env.DISCORD_GUILD_ID) return

      for (const handler of this.messageUpdateHandlers) {
        await handler(normalized)
      }
    } catch (err) {
      this.logger.error({ err }, 'Erro ao processar edicao de mensagem Discord')
    }
  }

  private async sendTextAsync(
    channelId: string,
    text: string,
    automated: boolean
  ): Promise<boolean> {
    try {
      const channel = await this.client.channels.fetch(channelId)
      if (!channel?.isSendable()) {
        this.logger.warn({ channelId }, 'Canal Discord nao permite envio')
        return false
      }

      const formatted = renderMentionAliasesForDiscord(
        formatForPlatform(text, 'discord')
      )
      for (const chunk of splitDiscordMessage(formatted)) {
        await channel.send({
          content: chunk,
          allowedMentions: { parse: ['users', 'roles'] },
        })
      }

      this.logger.debug(
        { channelId, automated, preview: text.slice(0, 60) },
        'Mensagem Discord enviada'
      )
      return true
    } catch (err) {
      this.logger.error({ err, channelId }, 'Erro ao enviar mensagem Discord')
      return false
    }
  }
}

function getDiscordChannelName(message: Message): string | undefined {
  const channel = message.channel
  if ('name' in channel && typeof channel.name === 'string') return channel.name
  return undefined
}

function toDiscordTextMessage(message: Message): DiscordTextMessage | null {
  if (!message.inGuild()) return null

  return {
    guildId: message.guildId,
    channelId: message.channelId,
    messageId: message.id,
    content: message.content ?? '',
    cleanContent: message.cleanContent ?? message.content ?? '',
  }
}

function hasMessageManager(
  channel: unknown
): channel is { messages: { fetch(messageId: string): Promise<Message> } } {
  return (
    !!channel &&
    typeof channel === 'object' &&
    'messages' in channel &&
    !!(channel as { messages?: unknown }).messages
  )
}
