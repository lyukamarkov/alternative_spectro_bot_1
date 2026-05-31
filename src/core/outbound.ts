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
    type: 'composing' | 'paused' | 'available',
    jid: string
  ): Promise<void>
  sendMessage(
    jid: string,
    content: { text: string; mentions?: string[] }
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
  const now = new Date()
  const formatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    hour12: false,
    timeZone: env.TIMEZONE,
  })
  const hour = parseInt(formatter.format(now), 10)
  return (
    hour >= env.AUTOMATED_MESSAGES_START_HOUR &&
    hour < env.AUTOMATED_MESSAGES_END_HOUR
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
  private queue: Promise<void> = Promise.resolve()

  constructor(logger: Logger) {
    this.logger = logger.child({ module: 'outbound' })
  }

  /**
   * Envia uma mensagem de texto simples para um JID.
   */
  sendText(
    sock: SendableSocket,
    jid: string,
    text: string,
    automated = false
  ): void {
    this.queue = this.queue.then(() => this.execute(sock, jid, text, undefined, automated))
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
  ): void {
    this.queue = this.queue.then(() => this.execute(sock, jid, text, mentions, automated))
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
  ): Promise<void> {
    try {
      // Envios automaticos (jobs) sao bloqueados fora da janela horaria
      if (automated && !isWithinActiveHours()) {
        this.logger.debug(
          { jid },
          'Envio automatico ignorado: fora da janela horaria'
        )
        return
      }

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
      await sock.sendMessage(jid, content)

      this.logger.debug(
        { jid, preview: text.slice(0, 60) },
        'Mensagem enviada'
      )

      // Passo 3: jitter pos-envio -- intervalo aleatorio antes do proximo envio
      const jitterMs = randomBetween(
        env.OUTBOUND_JITTER_MIN_MS,
        env.OUTBOUND_JITTER_MAX_MS
      )
      await sleep(jitterMs)
    } catch (err) {
      // Nunca deixa um erro travar a fila -- loga e continua
      this.logger.error({ err, jid }, 'Erro ao enviar mensagem')
    }
  }
}
