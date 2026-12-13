/**
 * Roteador de comandos -- src/core/router.ts
 *
 * Toda mensagem de comando normalizada passa pelo Router. Ele decide:
 *   1. A mensagem veio de uma conversa autorizada?
 *   2. A mensagem comeca com o prefixo de comando?
 *   3. O comando existe?
 *   4. O remetente tem permissao suficiente?
 *
 * Adaptadores de canal, como WhatsApp/Baileys, devem converter eventos brutos
 * em IncomingCommand. Assim os handlers continuam recebendo CommandContext e
 * nao dependem do objeto bruto do canal.
 */

import type { Logger } from 'pino'

import { env } from '../config/env.js'
import type { Lang } from '../content/index.js'
import {
  isAutoSaiEnabled,
  isOpenSaiEnabled,
} from '../modules/ai/aiSettings.js'
import { getChannelSettings } from './channelSettings.js'
import type {
  CommandContext,
  CommandHandler,
  IncomingCommand,
  MediaPayload,
} from './commands.js'
import { isBotAdmin, isOwner } from './permissions.js'
import { isPlatformEnabled } from './platformSettings.js'
import type { IncomingMessage, WaClient } from './waClient.js'

// ---------------------------------------------------------------------------
// Rate Limiter simples (janela deslizante de 1 minuto por identidade)
// ---------------------------------------------------------------------------

class RateLimiter {
  private readonly counts = new Map<
    string,
    { count: number; windowStart: number }
  >()
  private readonly maxPerMin: number

  constructor(maxPerMin: number) {
    this.maxPerMin = maxPerMin
  }

  /** Retorna true se a requisicao deve ser bloqueada */
  isBlocked(key: string): boolean {
    const now = Date.now()
    const entry = this.counts.get(key)

    if (!entry || now - entry.windowStart > 60_000) {
      this.counts.set(key, { count: 1, windowStart: now })
      return false
    }

    if (entry.count >= this.maxPerMin) return true

    entry.count++
    return false
  }
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

export class Router {
  private readonly logger: Logger
  private readonly commands = new Map<string, CommandHandler>()
  private readonly rateLimiter = new RateLimiter(env.RATE_LIMIT_PER_JID_PER_MIN)

  constructor(logger: Logger) {
    this.logger = logger.child({ module: 'router' })
  }

  /**
   * Registra um comando.
   * @param name    - Nome do comando sem prefixo (ex: "ping", "group")
   * @param handler - Funcao chamada quando o comando e reconhecido
   */
  register(name: string, handler: CommandHandler): void {
    this.commands.set(name.toLowerCase(), handler)
    this.logger.debug({ command: name }, 'Comando registrado')
  }

  /**
   * Processa uma mensagem WhatsApp recebida pelo BaileysClient.
   * Este metodo existe como compatibilidade com o fluxo atual.
   */
  async handle(msg: IncomingMessage, client: WaClient): Promise<void> {
    const incoming = await this.fromWhatsAppMessage(msg, client)
    if (!incoming) return
    await this.handleCommand(incoming)
  }

  /**
   * Processa um comando ja normalizado por algum adaptador de canal.
   * Esta e a entrada comum para WhatsApp, Discord e canais futuros.
   */
  async handleCommand(incoming: IncomingCommand): Promise<void> {
    const { text } = incoming
    const hasPrefix = text.startsWith(env.BOT_PREFIX)

    if (!hasPrefix && incoming.implicitCommand !== 'sai') return

    const parts = hasPrefix
      ? text.slice(env.BOT_PREFIX.length).trim().split(/\s+/)
      : [incoming.implicitCommand!, ...text.trim().split(/\s+/).filter(Boolean)]
    let command = parts[0]?.toLowerCase() ?? ''
    let args = parts.slice(1)

    if (!command) return

    const outreachShortcut =
      /^(?:outreach|divulga(?:r|c[aã]o|ç[aã]o))(\d{2})$/i.exec(command)
    if (outreachShortcut) {
      command = 'outreach'
      args = [outreachShortcut[1]!, ...args]
    }

    const rateLimitKey = `${incoming.platform}:${incoming.senderId}`
    if (this.rateLimiter.isBlocked(rateLimitKey)) {
      this.logger.debug(
        { platform: incoming.platform, senderId: incoming.senderId, command },
        'Rate limit excedido -- ignorado'
      )
      return
    }

    const permissionIdentity = {
      platform: incoming.platform,
      id: incoming.permissionId,
      roleIds: incoming.permissionRoleIds ?? [],
    }
    const senderIsOwner = isOwner(permissionIdentity)
    const senderIsAdmin = isBotAdmin(permissionIdentity)
    const isChannelCommand = command === 'group' || command === 'channel'
    const isPlatformCommand =
      command === 'whatsapp' ||
      command === 'wa' ||
      command === 'discord' ||
      command === 'dc'
    const isOpenSaiCommand =
      command === 'opensai' ||
      command === 'closesai' ||
      command === 'autossai' ||
      command === 'autosai'
    const isSaiCommand = command === 'sai'
    const isAiAdminCommand = command === 'ai'
    const isOutreachCommand =
      command === 'outreach' ||
      command === 'divulgar' ||
      command === 'divulgacao' ||
      command === 'divulgação'
    const isOwnerDmUtilityCommand =
      command === 'menu' ||
      command === 'owner' ||
      command === 'dono' ||
      command === 'admin' ||
      command === 'adm' ||
      command === 'ping' ||
      command === 'help'

    // Se a plataforma estiver desativada globalmente (off), SOMENTE donos e admins
    // autorizados recebem resposta do bot. Membros comuns sao ignorados.
    if (!isPlatformEnabled(incoming.platform) && !senderIsAdmin) {
      this.logger.debug(
        { platform: incoming.platform, senderId: incoming.senderId, command },
        'Plataforma desativada globalmente para membros comuns -- comando ignorado'
      )
      return
    }

    if (!incoming.enabled) {
      const allowedInDisabledChat =
        (isChannelCommand && senderIsAdmin) ||
        ((isChannelCommand ||
          isPlatformCommand ||
          isOpenSaiCommand ||
          isAiAdminCommand ||
          isOutreachCommand ||
          isOwnerDmUtilityCommand) &&
          senderIsOwner) ||
        (isSaiCommand && (isOpenSaiEnabled() || senderIsOwner))

      if (!allowedInDisabledChat) {
        return
      }
    }

    const handler = this.commands.get(command)
    if (!handler) {
      this.logger.debug(
        { platform: incoming.platform, command, senderId: incoming.senderId },
        'Comando desconhecido ignorado'
      )
      return
    }

    const ctx: CommandContext = {
      platform: incoming.platform,
      conversationId: incoming.conversationId,
      guildId: incoming.guildId,
      conversationName: incoming.conversationName,
      senderId: incoming.senderId,
      groupJid: incoming.conversationId,
      senderJid: incoming.senderId,
      senderName: incoming.senderName,
      isDirectMessage: incoming.isDirectMessage,
      text,
      command,
      args,
      lang: incoming.lang,
      isOwner: senderIsOwner,
      isBotAdmin: senderIsAdmin,
      reply: incoming.reply,
      replyMedia: incoming.replyMedia,
      mentions: incoming.mentions,
      quotedSenderId: incoming.quotedSenderId,
      autoTriggered: !hasPrefix && incoming.implicitCommand === 'sai',
    }

    this.logger.info(
      {
        platform: incoming.platform,
        command,
        args,
        senderId: incoming.senderId,
        conversationId: incoming.conversationId,
      },
      'Executando comando'
    )

    try {
      await handler(ctx)
    } catch (err) {
      this.logger.error({ err, command }, 'Erro no handler de comando')
    }
  }

  private async fromWhatsAppMessage(
    msg: IncomingMessage,
    client: WaClient
  ): Promise<IncomingCommand | null> {
    if (!msg.key || !msg.message) return null

    const remoteJid = msg.key.remoteJid ?? ''
    if (
      !remoteJid ||
      remoteJid === 'status@broadcast' ||
      remoteJid.endsWith('@broadcast') ||
      remoteJid.endsWith('@newsletter')
    ) {
      return null
    }

    const isGroup = remoteJid.endsWith('@g.us')
    const isDirect =
      remoteJid.endsWith('@s.whatsapp.net') || remoteJid.endsWith('@lid')
    if (!isGroup && !isDirect) return null

    const senderJid = isGroup ? (msg.key.participant ?? '') : remoteJid
    if (!senderJid) return null

    const rawText =
      msg.message.conversation ?? msg.message.extendedTextMessage?.text ?? ''
    const hasPrefix = rawText.startsWith(env.BOT_PREFIX)

    const contextInfo =
      msg.message.extendedTextMessage?.contextInfo ??
      msg.message.imageMessage?.contextInfo ??
      msg.message.videoMessage?.contextInfo
    const mentions = (contextInfo?.mentionedJid ?? []).filter(
      Boolean
    ) as string[]
    const quotedSenderId = contextInfo?.participant ?? undefined

    let normalizedText = rawText
    let implicitCommand: 'sai' | undefined

    if (!hasPrefix) {
      // Nunca dispara modo automatico em mensagens enviadas pelo proprio aparelho do bot
      // para evitar responder conversas pessoais do dono com outros contatos ou gerar loops.
      if (msg.key.fromMe) return null
      if (!isAutoSaiEnabled()) return null

      if (isGroup) {
        const botMentioned = mentions.some(
          (mentionJid) => client.isBotJid?.(mentionJid) ?? false
        )
        const botQuoted = quotedSenderId
          ? (client.isBotJid?.(quotedSenderId) ?? false)
          : false
        if (!botMentioned && !botQuoted) return null

        normalizedText = stripBotMentions(rawText, mentions, client).trim()
      } else {
        normalizedText = rawText.trim()
      }

      if (!normalizedText) return null
      implicitCommand = 'sai'
    }

    // Resolve o numero de telefone antes da checagem de permissao.
    // Se a mensagem partiu do proprio aparelho do bot (fromMe), identifica como BOT_PHONE
    // permitindo que o dono teste ou execute comandos no chat consigo mesmo ou em grupos.
    const senderPhone = msg.key.fromMe
      ? env.BOT_PHONE
      : await client.resolvePhoneAsync(remoteJid, senderJid)
    const senderName =
      msg.pushName?.trim() ||
      client.getDisplayName(senderJid) ||
      senderPhone ||
      undefined

    const channel = getChannelSettings('whatsapp', remoteJid)
    const groupEnabled = isGroup ? (channel?.enabled ?? false) : false
    const groupLang = (channel?.language ?? 'us') as Lang

    return {
      platform: 'whatsapp',
      conversationId: remoteJid,
      guildId: undefined,
      conversationName: channel?.name ?? undefined,
      senderId: senderJid,
      permissionId: senderPhone || senderJid,
      senderName,
      isDirectMessage: isDirect,
      text: normalizedText,
      enabled: groupEnabled,
      lang: groupLang,
      mentions,
      quotedSenderId,
      implicitCommand,
      reply: (replyText: string) => {
        void client.sendText(remoteJid, replyText).catch((err: unknown) => {
          this.logger.error(
            { err, remoteJid },
            'Erro ao responder mensagem WhatsApp'
          )
        })
      },
      replyMedia: async (media: MediaPayload) => {
        try {
          return await client.sendMedia(remoteJid, media)
        } catch (err) {
          this.logger.error(
            { err, remoteJid, type: media.type },
            'Erro ao responder midia WhatsApp'
          )
          return false
        }
      },
    }
  }
}

function stripBotMentions(
  text: string,
  mentions: string[],
  client: WaClient
): string {
  let cleaned = text
  for (const mentionJid of mentions) {
    if (!client.isBotJid?.(mentionJid)) continue
    const userPart = mentionJid.split('@')[0]?.split(':')[0]
    if (!userPart) continue
    const escaped = userPart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    cleaned = cleaned.replace(new RegExp(`@${escaped}\\b`, 'g'), ' ')
  }
  return cleaned.replace(/\s+/g, ' ').trim()
}
