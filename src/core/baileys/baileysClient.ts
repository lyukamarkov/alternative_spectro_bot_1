/**
 * Implementacao Baileys do cliente WhatsApp -- src/core/baileys/baileysClient.ts
 */

import { mkdir } from 'node:fs/promises'
import path from 'node:path'

import makeWASocket, {
  Browsers,
  DEFAULT_CONNECTION_CONFIG,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  useMultiFileAuthState,
  type proto,
  type WASocket,
} from 'baileys'
import type { Logger } from 'pino'

import { OutboundQueue } from '../outbound.js'
import { jidToPhone } from '../permissions.js'
import type { MediaPayload } from '../commands.js'
import type {
  GroupMemberInfo,
  IncomingMessage,
  MessageHandler,
  ParticipantUpdate,
  ParticipantUpdateHandler,
  RemoveGroupParticipantResult,
  WaClient,
  WhatsAppCheckResult,
} from '../waClient.js'

// ---------------------------------------------------------------------------
// Tipos internos
// ---------------------------------------------------------------------------

interface BaileysClientOptions {
  logger: Logger
  pairingMethod: 'qr' | 'code'
  botPhone?: string
  authDir?: string
}

// ---------------------------------------------------------------------------
// Constantes
// ---------------------------------------------------------------------------

const BASE_RECONNECT_DELAY_MS = 3_000
const MAX_RECONNECT_DELAY_MS = 60_000

// ---------------------------------------------------------------------------
// Classe
// ---------------------------------------------------------------------------

export class BaileysClient implements WaClient {
  private readonly logger: Logger
  private readonly pairingMethod: 'qr' | 'code'
  private readonly botPhone?: string
  private readonly authDir: string

  private sock: WASocket | null = null

  private readonly handlers: MessageHandler[] = []
  private readonly participantHandlers: ParticipantUpdateHandler[] = []
  private readonly outbound: OutboundQueue

  private shouldReconnect = true
  private reconnectAttempts = 0
  private reconnectTimer: NodeJS.Timeout | null = null
  private pairingCodeSent = false

  /**
   * Cache LID -> telefone.
   * Populado no sync de contatos e no fallback de groupMetadata.
   */
  private readonly lidToPhone = new Map<string, string>()

  /**
   * Cache JID -> nome de exibicao (pushName).
   * Populado a medida que mensagens chegam -- usado nas mensagens de adeus.
   */
  private readonly pushNameCache = new Map<string, string>()

  private connectResolve: (() => void) | null = null
  private connectReject: ((err: Error) => void) | null = null
  private isFirstConnection = true

  constructor(options: BaileysClientOptions) {
    this.logger = options.logger.child({ module: 'wa-client' })
    this.pairingMethod = options.pairingMethod
    this.botPhone = options.botPhone
    this.authDir = options.authDir ?? path.join(process.cwd(), 'auth')
    this.outbound = new OutboundQueue(options.logger)
  }

  // -------------------------------------------------------------------------
  // Interface publica (WaClient)
  // -------------------------------------------------------------------------

  async connect(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.connectResolve = resolve
      this.connectReject = reject
      void this.initSocket()
    })
  }

  onMessage(handler: MessageHandler): void {
    this.handlers.push(handler)
  }

  onParticipantUpdate(handler: ParticipantUpdateHandler): void {
    this.participantHandlers.push(handler)
  }

  async sendText(
    jid: string,
    text: string,
    automated = false
  ): Promise<boolean> {
    if (!this.sock) {
      this.logger.warn(
        { jid },
        'sendText chamado sem conexao ativa -- ignorado'
      )
      return false
    }
    return await this.outbound.sendText(this.sock, jid, text, automated)
  }

  async sendMedia(
    jid: string,
    media: MediaPayload,
    automated = false
  ): Promise<boolean> {
    if (!this.sock) {
      this.logger.warn(
        { jid, type: media.type },
        'sendMedia chamado sem conexao ativa -- ignorado'
      )
      return false
    }
    return await this.outbound.sendMedia(this.sock, jid, media, automated)
  }

  async sendMentionText(
    jid: string,
    text: string,
    mentions: string[],
    automated = false
  ): Promise<boolean> {
    if (!this.sock) {
      this.logger.warn(
        { jid },
        'sendMentionText chamado sem conexao ativa -- ignorado'
      )
      return false
    }
    return await this.outbound.sendMention(
      this.sock,
      jid,
      text,
      mentions,
      automated
    )
  }

  getDisplayName(jid: string): string | undefined {
    return this.pushNameCache.get(jid)
  }

  isBotJid(jid: string): boolean {
    const clean = jid.replace(/:\d+@/, '@')
    if (!clean) return false

    const botIdClean = this.sock?.user?.id?.replace(/:\d+@/, '@')
    if (botIdClean && clean === botIdClean) return true

    const botLidClean = this.sock?.user?.lid?.replace(/:\d+@/, '@')
    if (botLidClean && clean === botLidClean) return true

    if (this.botPhone && jidToPhone(clean) === this.botPhone) {
      return true
    }

    return false
  }

  async checkWhatsAppNumber(phone: string): Promise<WhatsAppCheckResult> {
    if (!this.sock) {
      return { status: 'error', reason: 'WhatsApp socket not connected' }
    }

    const clean = phone.replace(/\D/g, '')
    if (!clean) {
      return { status: 'not_found' }
    }

    try {
      const results = await this.sock.onWhatsApp(clean)
      const match = Array.isArray(results) ? results[0] : undefined
      if (match?.exists && match.jid) {
        return { status: 'exists', jid: match.jid }
      }
      return { status: 'not_found' }
    } catch (err) {
      this.logger.warn({ err, phone: clean }, 'Falha ao validar numero via onWhatsApp')
      return {
        status: 'error',
        reason: err instanceof Error ? err.message : String(err),
      }
    }
  }

  async removeGroupParticipant(
    groupJid: string,
    target: { jid?: string; phone?: string }
  ): Promise<RemoveGroupParticipantResult> {
    if (!this.sock) {
      this.logger.warn(
        { groupJid },
        'removeGroupParticipant chamado sem conexao ativa'
      )
      return { status: 'error' }
    }

    try {
      const meta = await this.sock.groupMetadata(groupJid)

      // 1. Identificar se o proprio bot e admin neste grupo
      const rawBotId = this.sock.user?.id ?? ''
      const botJidClean = rawBotId ? rawBotId.replace(/:.*@/, '@') : ''
      const botPhone =
        this.botPhone ?? (botJidClean ? jidToPhone(botJidClean) : '')

      const botParticipant = meta.participants.find((p) => {
        const pJidClean = p.id.replace(/:.*@/, '@')
        if (botJidClean && pJidClean === botJidClean) return true
        if (botPhone) {
          const phone =
            this.resolvePhone(p.id) ||
            (p.phoneNumber ? jidToPhone(p.phoneNumber) : '')
          if (phone === botPhone) return true
        }
        return false
      })

      const isBotAdmin =
        botParticipant?.admin === 'admin' ||
        botParticipant?.admin === 'superadmin'

      if (!isBotAdmin) {
        return { status: 'bot_not_admin' }
      }

      // 2. Localizar o participante alvo
      const cleanTargetPhone = target.phone
        ? target.phone.replace(/\D/g, '')
        : ''
      const cleanTargetJid = target.jid
        ? target.jid.replace(/:.*@/, '@')
        : ''

      let matched = meta.participants.find((p) => {
        const pJidClean = p.id.replace(/:.*@/, '@')
        const pLidClean = p.lid ? p.lid.replace(/:.*@/, '@') : ''

        if (
          cleanTargetJid &&
          (pJidClean === cleanTargetJid || pLidClean === cleanTargetJid)
        ) {
          return true
        }

        if (cleanTargetPhone) {
          const resolved =
            this.resolvePhone(p.id) ||
            (p.phoneNumber ? jidToPhone(p.phoneNumber) : '')
          if (
            resolved === cleanTargetPhone ||
            resolved.endsWith(cleanTargetPhone) ||
            cleanTargetPhone.endsWith(resolved)
          ) {
            return true
          }
        }

        return false
      })

      if (!matched) {
        return { status: 'not_in_group' }
      }

      // 3. Proteger administradores do grupo contra remocao acidental
      if (matched.admin === 'admin' || matched.admin === 'superadmin') {
        const resolvedPhone =
          this.resolvePhone(matched.id) ||
          (matched.phoneNumber ? jidToPhone(matched.phoneNumber) : '')
        return {
          status: 'target_is_admin',
          targetJid: matched.id,
          targetPhone: resolvedPhone,
        }
      }

      // 4. Executar remocao no Baileys
      const res = await this.sock.groupParticipantsUpdate(
        groupJid,
        [matched.id],
        'remove'
      )

      const statusItem = res?.[0]?.status
      this.logger.info(
        { groupJid, targetJid: matched.id, statusItem },
        'Resultado de groupParticipantsUpdate (remove)'
      )

      const resolvedPhone =
        this.resolvePhone(matched.id) ||
        (matched.phoneNumber ? jidToPhone(matched.phoneNumber) : '')

      if (statusItem === '200' || !statusItem) {
        return {
          status: 'success',
          targetJid: matched.id,
          targetPhone: resolvedPhone,
        }
      }

      return { status: 'error' }
    } catch (err) {
      this.logger.error(
        { err, groupJid, target },
        'Excecao ao remover participante de grupo via Baileys'
      )
      return { status: 'error' }
    }
  }

  async getGroupParticipants(groupJid: string): Promise<GroupMemberInfo[]> {
    if (!this.sock) {
      this.logger.warn(
        { groupJid },
        'getGroupParticipants chamado sem conexao ativa'
      )
      return []
    }

    try {
      const meta = await this.sock.groupMetadata(groupJid)
      return meta.participants.map((p) => ({
        id: p.id,
        phoneNumber: p.phoneNumber,
        lid: p.lid,
        admin: p.admin,
      }))
    } catch (err) {
      this.logger.error(
        { err, groupJid },
        'Erro ao obter participantes do grupo via Baileys'
      )
      return []
    }
  }

  async deleteMessage(
    groupJid: string,
    key: proto.IMessageKey
  ): Promise<boolean> {
    if (!this.sock) {
      this.logger.warn({ groupJid }, 'deleteMessage chamado sem conexao ativa')
      return false
    }

    try {
      await this.sock.sendMessage(groupJid, { delete: key })
      this.logger.info(
        { groupJid, keyId: key.id },
        'Mensagem apagada no WhatsApp com sucesso'
      )
      return true
    } catch (err) {
      this.logger.error(
        { err, groupJid, key },
        'Erro ao deletar mensagem no WhatsApp via Baileys'
      )
      return false
    }
  }

  resolvePhone(jid: string): string {
    if (!jid) return ''
    if (jid.endsWith('@lid')) {
      return (
        this.lidToPhone.get(jid) ??
        this.lidToPhone.get(jid.replace(/:\d+@lid$/, '@lid')) ??
        ''
      )
    }
    return jidToPhone(jid)
  }

  async resolvePhoneAsync(
    groupJid: string,
    senderJid: string
  ): Promise<string> {
    const cached = this.resolvePhone(senderJid)
    if (cached) return cached
    if (!this.sock) return ''
    if (!senderJid.endsWith('@lid')) return ''

    try {
      const pnJid =
        await this.sock.signalRepository.lidMapping.getPNForLID(senderJid)
      if (pnJid) {
        const phone = jidToPhone(pnJid)
        if (phone) {
          this.cacheLid(senderJid, phone)
          return phone
        }
      }
    } catch (err) {
      this.logger.warn(
        { err, senderJid },
        'signalRepository.lidMapping.getPNForLID falhou -- usando fallback groupMetadata'
      )
    }

    if (!groupJid.endsWith('@g.us')) {
      return this.resolvePhone(senderJid)
    }

    try {
      const meta = await this.sock.groupMetadata(groupJid)

      if (meta.owner && meta.ownerPn) {
        const ownerPhone = jidToPhone(meta.ownerPn)
        if (ownerPhone) this.cacheLid(meta.owner, ownerPhone)
      }

      for (const p of meta.participants) {
        const lid = p.lid
        const phoneJid = p.phoneNumber
        if (lid && phoneJid) {
          const phone = jidToPhone(phoneJid)
          if (phone) this.cacheLid(lid, phone)
        }
      }

      return this.resolvePhone(senderJid)
    } catch (err) {
      this.logger.warn(
        { err, groupJid, senderJid },
        'groupMetadata fallback falhou'
      )
      return ''
    }
  }

  async disconnect(): Promise<void> {
    this.shouldReconnect = false
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }

    const socket = this.sock
    this.sock = null
    if (socket) {
      try {
        // end() fecha o transporte sem revogar a sessao vinculada.
        // logout() exigiria um novo pareamento em toda parada controlada.
        await socket.end(undefined)
      } catch {
        // O socket pode ja ter sido fechado pelo servidor.
      }
    }
    this.logger.info('Desconectado do WhatsApp')
  }

  // -------------------------------------------------------------------------
  // Inicializacao do socket
  // -------------------------------------------------------------------------

  private async initSocket(): Promise<void> {
    try {
      await mkdir(this.authDir, { recursive: true })

      const { state, saveCreds } = await useMultiFileAuthState(this.authDir)

      let version = DEFAULT_CONNECTION_CONFIG.version
      try {
        const result = await fetchLatestBaileysVersion()
        version = result.version
        this.logger.debug(
          { version: version.join('.') },
          'Versao do protocolo WA obtida com sucesso'
        )
      } catch {
        this.logger.warn(
          'Nao foi possivel buscar a versao mais recente do WA. ' +
            'Usando versao embutida como fallback.'
        )
      }

      const socket = makeWASocket({
        version,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        logger: this.logger.child({ module: 'baileys-internal' }) as any,
        auth: {
          creds: state.creds,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          keys: makeCacheableSignalKeyStore(state.keys, this.logger as any),
        },
        browser: Browsers.ubuntu('Chrome'),
        printQRInTerminal: false,
        syncFullHistory: false,
      })
      this.sock = socket

      socket.ev.process(async (events) => {
        // Eventos de uma conexao antiga nao podem alterar o estado atual.
        if (this.sock !== socket) return

        if (events['connection.update']) {
          await this.handleConnectionUpdate(events['connection.update'], socket)
        }

        if (events['creds.update']) {
          await saveCreds()
        }

        // Contatos sincronizados -- popula cache LID->telefone
        if (events['contacts.upsert']) {
          for (const contact of events['contacts.upsert']) {
            const lid = contact.lid
            const phoneJid =
              contact.phoneNumber ??
              (contact.id?.endsWith('@s.whatsapp.net') ? contact.id : undefined)
            if (lid && phoneJid) {
              const phone = jidToPhone(phoneJid)
              if (phone) this.cacheLid(lid, phone)
            }
          }
        }

        // Mensagens recebidas -- popula cache pushName e despacha handlers
        if (events['messages.upsert']) {
          const { messages, type } = events['messages.upsert']
          if (type === 'notify') {
            for (const msg of messages) {
              if (msg.key.fromMe && this.outbound.wasSentByBot(msg.key.id)) {
                continue
              }
              // Captura o nome de exibicao do remetente para o cache
              const cacheJid = msg.key.participant ?? msg.key.remoteJid
              if (cacheJid && msg.pushName) {
                this.pushNameCache.set(cacheJid, msg.pushName)
              }
              await this.dispatchMessage(msg)
            }
          }
        }

        // Participantes entraram ou saíram de grupos
        if (events['group-participants.update']) {
          const ev = events['group-participants.update']
          const update: ParticipantUpdate = {
            groupJid: ev.id,
            // GroupParticipant e um objeto -- preferimos phoneNumber (ja resolvido)
            // e so caimos para id se phoneNumber nao existir
            participants: ev.participants.map((p) => {
              if (typeof p === 'string') return p
              const gp = p as { id: string; phoneNumber?: string }
              return gp.phoneNumber ?? gp.id
            }),
            action: ev.action as ParticipantUpdate['action'],
          }
          await this.dispatchParticipantUpdate(update)
        }
      })
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err))
      this.logger.error({ err }, 'Erro fatal ao inicializar o socket Baileys')
      this.connectReject?.(error)
      this.connectResolve = null
      this.connectReject = null
    }
  }

  // -------------------------------------------------------------------------
  // Gerenciamento da conexao
  // -------------------------------------------------------------------------

  private async handleConnectionUpdate(
    update: Partial<{
      connection: 'open' | 'connecting' | 'close'
      lastDisconnect: { error: unknown; date: Date }
      qr?: string
      isNewLogin?: boolean
    }>,
    socket: WASocket
  ): Promise<void> {
    if (this.sock !== socket) return

    const { connection, lastDisconnect, qr } = update

    if (qr !== undefined && !this.sock?.authState.creds.registered) {
      await this.handlePairing(qr)
    }

    if (connection === 'open') {
      this.reconnectAttempts = 0
      this.logger.info('Conectado ao WhatsApp com sucesso')

      if (this.isFirstConnection) {
        this.isFirstConnection = false
        this.connectResolve?.()
        this.connectResolve = null
        this.connectReject = null
      }
    }

    if (connection === 'close') {
      const statusCode = (
        lastDisconnect?.error as
          | { output?: { statusCode?: number } }
          | undefined
      )?.output?.statusCode

      const isLoggedOut = statusCode === DisconnectReason.loggedOut

      // Nunca tenta enviar por um socket que ja foi fechado.
      this.sock = null

      if (isLoggedOut) {
        this.shouldReconnect = false
        const message =
          'Sessao encerrada (logout). Para reconectar:\n' +
          '    1. Delete a pasta auth/\n' +
          '    2. Reinicie o bot com npm run dev\n' +
          '    3. Pareie novamente'
        this.logger.warn(message)

        if (this.isFirstConnection) {
          this.isFirstConnection = false
          this.connectReject?.(new Error('WhatsApp logout -- sessao invalida'))
          this.connectResolve = null
          this.connectReject = null
        }
        return
      }

      if (this.shouldReconnect) {
        this.scheduleReconnect(statusCode)
      }
    }
  }

  private scheduleReconnect(statusCode: number | undefined): void {
    if (this.reconnectTimer || !this.shouldReconnect) return

    this.reconnectAttempts++
    const exponent = Math.min(this.reconnectAttempts - 1, 5)
    const delayMs = Math.min(
      MAX_RECONNECT_DELAY_MS,
      BASE_RECONNECT_DELAY_MS * Math.pow(2, exponent)
    )

    this.logger.warn(
      `Conexao encerrada (codigo ${statusCode ?? '?'}). ` +
        `Reconectando em ${delayMs / 1_000}s ` +
        `(tentativa ${this.reconnectAttempts})...`
    )
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      void this.initSocket()
    }, delayMs)
  }

  // -------------------------------------------------------------------------
  // Pareamento
  // -------------------------------------------------------------------------

  private async handlePairing(qr: string): Promise<void> {
    if (this.pairingCodeSent) return

    if (this.pairingMethod === 'code') {
      if (!this.botPhone) {
        this.logger.error(
          'BOT_PHONE nao definido -- nao e possivel solicitar codigo de pareamento'
        )
        return
      }

      this.pairingCodeSent = true

      try {
        await sleep(2_000)
        const code = await this.sock!.requestPairingCode(this.botPhone)
        const formatted = code.match(/.{1,4}/g)?.join('-') ?? code

        this.logger.info('--------------------------------------------')
        this.logger.info(`  Codigo de pareamento: ${formatted}`)
        this.logger.info('--------------------------------------------')
        this.logger.info(`  No WhatsApp do numero ${this.botPhone}:`)
        this.logger.info('  Configuracoes -> Dispositivos vinculados')
        this.logger.info('  -> Vincular com numero de telefone')
        this.logger.info('  -> Digite o codigo acima')
        this.logger.info('--------------------------------------------')
        this.logger.info('  Aguardando pareamento...')
      } catch (err) {
        this.pairingCodeSent = false
        this.logger.error({ err }, 'Falha ao solicitar codigo de pareamento')
      }
    } else {
      this.logger.info('QR de pareamento recebido.')
      this.logger.info(`QR data: ${qr}`)
    }
  }

  // -------------------------------------------------------------------------
  // Despacho de eventos
  // -------------------------------------------------------------------------

  private async dispatchMessage(msg: IncomingMessage): Promise<void> {
    for (const handler of this.handlers) {
      try {
        await handler(msg)
      } catch (err) {
        this.logger.error({ err }, 'Erro nao tratado em handler de mensagem')
      }
    }
  }

  private async dispatchParticipantUpdate(
    update: ParticipantUpdate
  ): Promise<void> {
    for (const handler of this.participantHandlers) {
      try {
        await handler(update)
      } catch (err) {
        this.logger.error(
          { err, update },
          'Erro nao tratado em handler de participante'
        )
      }
    }
  }

  // -------------------------------------------------------------------------
  // Utilitarios privados
  // -------------------------------------------------------------------------

  private cacheLid(lid: string, phone: string): void {
    this.lidToPhone.set(lid, phone)
    const base = lid.replace(/:\d+@lid$/, '@lid')
    if (base !== lid) this.lidToPhone.set(base, phone)
  }
}

// ---------------------------------------------------------------------------
// Utilitario
// ---------------------------------------------------------------------------

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
