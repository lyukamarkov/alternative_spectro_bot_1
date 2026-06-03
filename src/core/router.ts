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
import { getChannelSettings } from './channelSettings.js'
import type { CommandContext, CommandHandler, IncomingCommand } from './commands.js'
import { isBotAdmin, isOwner } from './permissions.js'
import type { IncomingMessage, WaClient } from './waClient.js'

// ---------------------------------------------------------------------------
// Rate Limiter simples (janela deslizante de 1 minuto por identidade)
// ---------------------------------------------------------------------------

class RateLimiter {
  private readonly counts = new Map<string, { count: number; windowStart: number }>()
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

    if (!text.startsWith(env.BOT_PREFIX)) return

    const parts = text.slice(env.BOT_PREFIX.length).trim().split(/\s+/)
    const command = parts[0]?.toLowerCase() ?? ''
    const args = parts.slice(1)

    if (!command) return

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
    const isChannelCommand = command === 'group' || command === 'channel'

    if (!incoming.enabled) {
      if (isChannelCommand && senderIsOwner) {
        // Permite somente group/channel on/off de donos em conversas nao autorizadas.
      } else {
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
      text,
      command,
      args,
      lang: incoming.lang,
      isOwner: senderIsOwner,
      isBotAdmin: isBotAdmin(permissionIdentity),
      reply: incoming.reply,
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

    const groupJid = msg.key.remoteJid ?? ''
    if (!groupJid.endsWith('@g.us')) return null

    const senderJid = msg.key.participant ?? ''
    if (!senderJid) return null

    if (msg.key.fromMe) return null

    const text =
      msg.message.conversation ??
      msg.message.extendedTextMessage?.text ??
      ''

    if (!text.startsWith(env.BOT_PREFIX)) return null

    // Resolve o numero de telefone antes da checagem de permissao.
    // Em grupos, Baileys 7 pode entregar JIDs @lid sem telefone visivel.
    const senderPhone = await client.resolvePhoneAsync(groupJid, senderJid)

    const channel = getChannelSettings('whatsapp', groupJid)
    const groupEnabled = channel?.enabled ?? false
    const groupLang = (channel?.language ?? 'us') as Lang

    return {
      platform: 'whatsapp',
      conversationId: groupJid,
      guildId: undefined,
      conversationName: channel?.name ?? undefined,
      senderId: senderJid,
      permissionId: senderPhone || senderJid,
      text,
      enabled: groupEnabled,
      lang: groupLang,
      reply: (replyText: string) => client.sendText(groupJid, replyText),
    }
  }
}
