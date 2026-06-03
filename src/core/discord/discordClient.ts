/**
 * Cliente Discord -- adaptador de canal para o Router.
 *
 * Recebe mensagens do Discord, normaliza para IncomingCommand e envia
 * respostas pelo proprio DiscordClient.
 */

import {
  Client,
  Events,
  GatewayIntentBits,
  type Message,
} from 'discord.js'
import type { Logger } from 'pino'

import { env } from '../../config/env.js'
import { getChannelSettings } from '../channelSettings.js'
import type { IncomingCommand } from '../commands.js'
import { formatForPlatform, splitDiscordMessage } from '../messageFormat.js'

export type DiscordCommandHandler = (
  command: IncomingCommand
) => void | Promise<void>

interface DiscordClientOptions {
  logger: Logger
}

export class DiscordClient {
  readonly platform = 'discord' as const

  private readonly logger: Logger
  private readonly client: Client
  private readonly handlers: DiscordCommandHandler[] = []
  private connected = false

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

  async connect(): Promise<void> {
    if (this.connected) return

    this.client.on(Events.MessageCreate, (message) => {
      void this.handleMessage(message)
    })

    await new Promise<void>((resolve, reject) => {
      let settled = false

      const settle = (fn: () => void): void => {
        if (settled) return
        settled = true
        clearTimeout(timeout)
        fn()
      }

      const timeout = setTimeout(() => {
        settle(() => reject(new Error('Timeout ao conectar ao Discord')))
      }, 30_000)

      this.client.once(Events.ClientReady, (readyClient) => {
        settle(() => {
          this.connected = true
          this.logger.info(
            { user: readyClient.user.tag },
            'Conectado ao Discord com sucesso'
          )
          resolve()
        })
      })

      this.client.login(env.DISCORD_TOKEN).catch((err: unknown) => {
        settle(() => reject(err instanceof Error ? err : new Error(String(err))))
      })
    })
  }

  async disconnect(): Promise<void> {
    if (!this.connected) return
    this.client.destroy()
    this.connected = false
    this.logger.info('Desconectado do Discord')
  }

  sendText(channelId: string, text: string, automated = false): void {
    void this.sendTextAsync(channelId, text, automated)
  }

  private async handleMessage(message: Message): Promise<void> {
    try {
      if (!message.inGuild()) return
      if (message.author.bot) return
      if (message.guildId !== env.DISCORD_GUILD_ID) return
      if (env.DISCORD_CHANNEL_IDS.length > 0 && !env.DISCORD_CHANNEL_IDS.includes(message.channelId)) {
        return
      }

      const text = message.content ?? ''
      if (!text.startsWith(env.BOT_PREFIX)) return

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
        text,
        enabled: channel?.enabled ?? false,
        lang: channel?.language ?? 'us',
        reply: (replyText: string) => this.sendText(message.channelId, replyText),
      }

      for (const handler of this.handlers) {
        await handler(incoming)
      }
    } catch (err) {
      this.logger.error({ err }, 'Erro ao processar mensagem Discord')
    }
  }

  private async sendTextAsync(
    channelId: string,
    text: string,
    automated: boolean
  ): Promise<void> {
    try {
      const channel = await this.client.channels.fetch(channelId)
      if (!channel?.isSendable()) {
        this.logger.warn({ channelId }, 'Canal Discord nao permite envio')
        return
      }

      const formatted = formatForPlatform(text, 'discord')
      for (const chunk of splitDiscordMessage(formatted)) {
        await channel.send({
          content: chunk,
          allowedMentions: { parse: [] },
        })
      }

      this.logger.debug(
        { channelId, automated, preview: text.slice(0, 60) },
        'Mensagem Discord enviada'
      )
    } catch (err) {
      this.logger.error({ err, channelId }, 'Erro ao enviar mensagem Discord')
    }
  }
}

function getDiscordChannelName(message: Message): string | undefined {
  const channel = message.channel
  if ('name' in channel && typeof channel.name === 'string') return channel.name
  return undefined
}
