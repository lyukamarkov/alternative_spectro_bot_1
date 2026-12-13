/**
 * Supervisao independente de conexao para adaptadores de canal.
 *
 * Uma falha inicial de WhatsApp ou Discord nao encerra o processo nem impede
 * o outro canal de operar. Cada supervisor possui seu proprio backoff.
 */

import type { Logger } from 'pino'

export interface ConnectableClient {
  connect(): Promise<void>
}

export interface ConnectionSupervisorOptions {
  platform: string
  client: ConnectableClient
  logger: Logger
  onConnected?: () => void | Promise<void>
  baseRetryMs?: number
  maxRetryMs?: number
}

export class ConnectionSupervisor {
  private readonly platform: string
  private readonly client: ConnectableClient
  private readonly logger: Logger
  private readonly onConnected?: () => void | Promise<void>
  private readonly baseRetryMs: number
  private readonly maxRetryMs: number

  private stopped = false
  private connecting = false
  private attempts = 0
  private retryTimer: NodeJS.Timeout | null = null

  constructor(options: ConnectionSupervisorOptions) {
    this.platform = options.platform
    this.client = options.client
    this.logger = options.logger.child({
      module: 'connection-supervisor',
      platform: options.platform,
    })
    this.onConnected = options.onConnected
    this.baseRetryMs = options.baseRetryMs ?? 2_000
    this.maxRetryMs = options.maxRetryMs ?? 60_000
  }

  start(): void {
    this.stopped = false
    void this.connect()
  }

  stop(): void {
    this.stopped = true
    if (this.retryTimer) {
      clearTimeout(this.retryTimer)
      this.retryTimer = null
    }
  }

  private async connect(): Promise<void> {
    if (this.stopped || this.connecting) return

    this.connecting = true
    try {
      await this.client.connect()
      this.attempts = 0
      this.logger.info('Canal conectado')

      try {
        await this.onConnected?.()
      } catch (err) {
        // Uma sincronizacao auxiliar nao deve derrubar uma conexao valida.
        this.logger.error({ err }, 'Falha apos conectar o canal')
      }
    } catch (err) {
      if (!this.stopped) this.scheduleRetry(err)
    } finally {
      this.connecting = false
    }
  }

  private scheduleRetry(err: unknown): void {
    if (this.retryTimer) return

    this.attempts++
    const exponent = Math.min(this.attempts - 1, 5)
    const delayMs = Math.min(
      this.maxRetryMs,
      this.baseRetryMs * Math.pow(2, exponent)
    )

    this.logger.error(
      { err, attempt: this.attempts, delayMs },
      'Falha ao conectar; nova tentativa agendada'
    )

    this.retryTimer = setTimeout(() => {
      this.retryTimer = null
      void this.connect()
    }, delayMs)
  }
}
