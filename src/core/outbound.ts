/**
 * Fila de envio de mensagens -- src/core/outbound.ts
 *
 * REGRA FUNDAMENTAL: nenhum lugar do codigo envia mensagens diretamente
 * pela Baileys. Todo envio passa por aqui, sem excecao.
 *
 * Por que? Tres razoes de seguranca:
 *
 * 1. ANTI-BAN: O WhatsApp detecta envios roboticos por padrao metronomico
 *    (mesmos intervalos entre mensagens). O jitter aleatoriza o tempo entre
 *    envios para imitar comportamento humano.
 *
 * 2. SERIALIZACAO: Nunca enviamos duas mensagens em paralelo. A fila garante
 *    que cada envio espera o anterior terminar. Rajadas de mensagens simultaneas
 *    sao um dos gatilhos de ban.
 *
 * 3. PRESENCA: Antes de cada mensagem, simulamos "digitando..." por um tempo
 *    aleatorio. Para o WhatsApp, o bot parece um humano digitando.
 */

import type { Logger } from 'pino'

import { env } from '../config/env.js'
import { getHourInTimezone, isHourWithinWindow } from './time.js'
import type { MediaPayload } from './commands.js'

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

/**
 * Interface minima do socket que precisamos para enviar mensagens.
 * Nao importamos WASocket diretamente -- isso mantem o outbound.ts
 * independente da Baileys e facil de testar com mocks.
 */
export interface SendableSocket {
  sendPresenceUpdate(
    type: 'composing' | 'paused' | 'available' | 'recording',
    jid: string
  ): Promise<void>
  sendMessage(
    jid: string,
    content:
      | { text: string; mentions?: string[] }
      | { image: Buffer; caption?: string; mentions?: string[] }
      | { video: Buffer; caption?: string; mentions?: string[] }
      | { audio: Buffer; mimetype?: string; ptt?: boolean }
      | {
          document: Buffer
          mimetype: string
          fileName?: string
          caption?: string
        }
  ): Promise<unknown>
}

// ---------------------------------------------------------------------------
// Utilitarios
// ---------------------------------------------------------------------------

/** Retorna um numero inteiro aleatorio entre min e max (inclusive) */
function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Verifica se o horario atual (no fuso configurado) esta dentro
 * da janela permitida para envios automaticos.
 * Usado para jobs agendados -- respostas a comandos nunca sao bloqueadas.
 */
function isWithinActiveHours(): boolean {
  const hour = getHourInTimezone(env.TIMEZONE)
  return isHourWithinWindow(
    hour,
    env.AUTOMATED_MESSAGES_START_HOUR,
    env.AUTOMATED_MESSAGES_END_HOUR
  )
}

// ---------------------------------------------------------------------------
// OutboundQueue
// ---------------------------------------------------------------------------

export class OutboundQueue {
  private readonly logger: Logger

  /**
   * A fila e uma corrente de Promises.
   * Cada envio e encadeado ao anterior: so comeca quando o anterior termina.
   * Isso garante serializacao sem precisar de locks ou semaforos.
   */
  private queue: Promise<unknown> = Promise.resolve()
  private readonly sentAt: number[] = []
  private readonly sentMessageIds = new Set<string>()

  constructor(logger: Logger) {
    this.logger = logger.child({ module: 'outbound' })
  }

  /**
   * Indica se o ID de mensagem informado foi enviado recentemente por este bot,
   * evitando loops de auto-resposta em eventos fromMe.
   */
  wasSentByBot(messageId?: string | null): boolean {
    return Boolean(messageId && this.sentMessageIds.has(messageId))
  }

  /**
   * Envia uma mensagem de texto simples para um JID.
   */
  sendText(
    sock: SendableSocket,
    jid: string,
    text: string,
    automated = false
  ): Promise<boolean> {
    const task = this.queue.then(() =>
      this.execute(sock, jid, text, undefined, automated)
    )
    this.queue = task.then(
      () => undefined,
      () => undefined
    )
    return task
  }

  /**
   * Envia uma mensagem de texto com mencoes (@mention).
   * O texto deve conter "@{phone}" e mentions deve incluir o JID completo.
   */
  sendMention(
    sock: SendableSocket,
    jid: string,
    text: string,
    mentions: string[],
    automated = false
  ): Promise<boolean> {
    const task = this.queue.then(() =>
      this.execute(sock, jid, text, mentions, automated)
    )
    this.queue = task.then(
      () => undefined,
      () => undefined
    )
    return task
  }

  /**
   * Envia uma mensagem com midia (imagem, video, audio ou documento) para um JID.
   */
  sendMedia(
    sock: SendableSocket,
    jid: string,
    media: MediaPayload,
    automated = false
  ): Promise<boolean> {
    const task = this.queue.then(() =>
      this.executeMedia(sock, jid, media, automated)
    )
    this.queue = task.then(
      () => undefined,
      () => undefined
    )
    return task
  }

  // -------------------------------------------------------------------------
  // Privado
  // -------------------------------------------------------------------------

  private async execute(
    sock: SendableSocket,
    jid: string,
    text: string,
    mentions: string[] | undefined,
    automated: boolean
  ): Promise<boolean> {
    try {
      // Envios automaticos (jobs) sao bloqueados fora da janela horaria
      if (automated && !isWithinActiveHours()) {
        this.logger.debug(
          { jid },
          'Envio automatico ignorado: fora da janela horaria'
        )
        return false
      }

      await this.waitForRateLimit()

      // Passo 1: simula "digitando..." por um tempo aleatorio
      const composingMs = randomBetween(
        env.COMPOSING_PRESENCE_MIN_MS,
        env.COMPOSING_PRESENCE_MAX_MS
      )
      await sock.sendPresenceUpdate('composing', jid)
      await sleep(composingMs)
      await sock.sendPresenceUpdate('paused', jid)

      // Passo 2: envia a mensagem (com ou sem mencoes)
      const content: { text: string; mentions?: string[] } = { text }
      if (mentions && mentions.length > 0) content.mentions = mentions
      const sent = await sock.sendMessage(jid, content)
      this.trackSentMessage(sent)

      this.logger.debug({ jid, preview: text.slice(0, 60) }, 'Mensagem enviada')

      // Passo 3: jitter pos-envio -- intervalo aleatorio antes do proximo envio
      const jitterMs = randomBetween(
        env.OUTBOUND_JITTER_MIN_MS,
        env.OUTBOUND_JITTER_MAX_MS
      )
      await sleep(jitterMs)
      return true
    } catch (err) {
      // Nunca deixa um erro travar a fila -- loga e continua.
      this.logger.error({ err, jid }, 'Erro ao enviar mensagem')
      return false
    }
  }

  private async executeMedia(
    sock: SendableSocket,
    jid: string,
    media: MediaPayload,
    automated: boolean
  ): Promise<boolean> {
    try {
      if (automated && !isWithinActiveHours()) {
        this.logger.debug(
          { jid },
          'Envio automatico ignorado: fora da janela horaria'
        )
        return false
      }

      await this.waitForRateLimit()

      const composingMs = randomBetween(
        env.COMPOSING_PRESENCE_MIN_MS,
        env.COMPOSING_PRESENCE_MAX_MS
      )
      const presenceType = media.type === 'audio' ? 'recording' : 'composing'
      await sock.sendPresenceUpdate(presenceType, jid)
      await sleep(composingMs)
      await sock.sendPresenceUpdate('paused', jid)

      let content: Parameters<SendableSocket['sendMessage']>[1]
      if (media.type === 'image') {
        content = { image: media.buffer, caption: media.caption }
      } else if (media.type === 'video') {
        content = { video: media.buffer, caption: media.caption }
      } else if (media.type === 'audio') {
        content = {
          audio: media.buffer,
          mimetype: media.mimetype ?? 'audio/mp4',
          ptt: true,
        }
      } else {
        content = {
          document: media.buffer,
          mimetype: media.mimetype ?? 'application/octet-stream',
          fileName: media.fileName ?? 'file',
          caption: media.caption,
        }
      }

      const sent = await sock.sendMessage(jid, content)
      this.trackSentMessage(sent)
      this.logger.debug({ jid, type: media.type }, 'Midia enviada')

      const jitterMs = randomBetween(
        env.OUTBOUND_JITTER_MIN_MS,
        env.OUTBOUND_JITTER_MAX_MS
      )
      await sleep(jitterMs)
      return true
    } catch (err) {
      this.logger.error({ err, jid, type: media.type }, 'Erro ao enviar midia')
      return false
    }
  }

  private async waitForRateLimit(): Promise<void> {
    const windowMs = 60_000

    while (true) {
      const now = Date.now()
      while (this.sentAt.length > 0 && now - this.sentAt[0]! >= windowMs) {
        this.sentAt.shift()
      }

      if (this.sentAt.length < env.RATE_LIMIT_OUTBOUND_PER_MIN) {
        this.sentAt.push(now)
        return
      }

      const waitMs = Math.max(0, windowMs - (now - this.sentAt[0]!))
      this.logger.debug({ waitMs }, 'Rate limit outbound aguardando')
      await sleep(waitMs)
    }
  }

  private trackSentMessage(sent: unknown): void {
    const id =
      sent &&
      typeof sent === 'object' &&
      'key' in sent &&
      (sent as { key?: { id?: unknown } }).key?.id
    if (typeof id !== 'string' || !id) return

    this.sentMessageIds.add(id)
    if (this.sentMessageIds.size > 500) {
      const oldest = this.sentMessageIds.values().next().value
      if (oldest) this.sentMessageIds.delete(oldest)
    }
  }
}
