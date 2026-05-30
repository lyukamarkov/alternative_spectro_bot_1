/**
 * Fila de envio de mensagens — src/core/outbound.ts
 *
 * REGRA FUNDAMENTAL: nenhum lugar do código envia mensagens diretamente
 * pela Baileys. Todo envio passa por aqui, sem exceção.
 *
 * Por quê? Três razões de segurança:
 *
 * 1. ANTI-BAN: O WhatsApp detecta envios robóticos por padrão metronômico
 *    (mesmos intervalos entre mensagens). O jitter aleatoriza o tempo entre
 *    envios para imitar comportamento humano.
 *
 * 2. SERIALIZAÇÃO: Nunca enviamos duas mensagens em paralelo. A fila garante
 *    que cada envio espera o anterior terminar. Rajadas de mensagens simultâneas
 *    são um dos gatilhos de ban.
 *
 * 3. PRESENÇA: Antes de cada mensagem, simulamos "digitando..." por um tempo
 *    aleatório. Para o WhatsApp, o bot parece um humano digitando.
 */

import type { Logger } from 'pino'

import { env } from '../config/env.js'

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

/**
 * Interface mínima do socket que precisamos para enviar mensagens.
 * Não importamos WASocket diretamente — isso mantém o outbound.ts
 * independente da Baileys e fácil de testar com mocks.
 */
export interface SendableSocket {
  sendPresenceUpdate(
    type: 'composing' | 'paused' | 'available',
    jid: string
  ): Promise<void>
  sendMessage(
    jid: string,
    content: { text: string }
  ): Promise<unknown>
}

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------

/** Retorna um número inteiro aleatório entre min e max (inclusive) */
function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Verifica se o horário atual (no fuso configurado) está dentro
 * da janela permitida para envios automáticos.
 * Usado para jobs agendados — respostas a comandos nunca são bloqueadas.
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
   * A fila é uma corrente de Promises.
   * Cada envio é encadeado ao anterior: só começa quando o anterior termina.
   * Isso garante serialização sem precisar de locks ou semáforos.
   */
  private queue: Promise<void> = Promise.resolve()

  constructor(logger: Logger) {
    this.logger = logger.child({ module: 'outbound' })
  }

  /**
   * Envia uma mensagem de texto para um JID.
   *
   * @param sock    - Socket Baileys ativo
   * @param jid     - Destinatário (grupo ou contato)
   * @param text    - Texto a enviar
   * @param automated - Se true, respeita a janela horária. Se false (padrão),
   *                    envia imediatamente (respostas a comandos)
   */
  sendText(
    sock: SendableSocket,
    jid: string,
    text: string,
    automated = false
  ): void {
    // Encadeia na fila — não aguardamos o retorno (fire-and-forget seguro)
    this.queue = this.queue.then(() => this.execute(sock, jid, text, automated))
  }

  // -------------------------------------------------------------------------
  // Privado
  // -------------------------------------------------------------------------

  private async execute(
    sock: SendableSocket,
    jid: string,
    text: string,
    automated: boolean
  ): Promise<void> {
    try {
      // Envios automáticos (jobs) são bloqueados fora da janela horária
      if (automated && !isWithinActiveHours()) {
        this.logger.debug(
          { jid },
          'Envio automático ignorado: fora da janela horária'
        )
        return
      }

      // Passo 1: simula "digitando..." por um tempo aleatório
      const composingMs = randomBetween(
        env.COMPOSING_PRESENCE_MIN_MS,
        env.COMPOSING_PRESENCE_MAX_MS
      )
      await sock.sendPresenceUpdate('composing', jid)
      await sleep(composingMs)
      await sock.sendPresenceUpdate('paused', jid)

      // Passo 2: envia a mensagem
      await sock.sendMessage(jid, { text })

      this.logger.debug(
        { jid, preview: text.slice(0, 60) },
        'Mensagem enviada'
      )

      // Passo 3: jitter pós-envio — intervalo aleatório antes do próximo envio
      const jitterMs = randomBetween(
        env.OUTBOUND_JITTER_MIN_MS,
        env.OUTBOUND_JITTER_MAX_MS
      )
      await sleep(jitterMs)
    } catch (err) {
      // Nunca deixa um erro travar a fila — loga e continua
      this.logger.error({ err, jid }, 'Erro ao enviar mensagem')
    }
  }
}
