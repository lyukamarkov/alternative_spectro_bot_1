/**
 * Cliente WhatsApp mock.
 *
 * Usado quando WA_CLIENT=mock para validar o bot sem abrir sessao Baileys.
 */

import type { Logger } from 'pino'

import { jidToPhone } from './permissions.js'
import type {
  IncomingMessage,
  MessageHandler,
  ParticipantUpdateHandler,
  WaClient,
} from './waClient.js'

interface MockWaClientOptions {
  logger: Logger
}

export class MockWaClient implements WaClient {
  private readonly logger: Logger
  private readonly handlers: MessageHandler[] = []
  private readonly participantHandlers: ParticipantUpdateHandler[] = []

  constructor(options: MockWaClientOptions) {
    this.logger = options.logger.child({ module: 'wa-client-mock' })
  }

  async connect(): Promise<void> {
    this.logger.info('WA_CLIENT=mock ativo -- conexao WhatsApp real desabilitada')
  }

  async disconnect(): Promise<void> {
    this.logger.info('Cliente WhatsApp mock encerrado')
  }

  onMessage(handler: MessageHandler): void {
    this.handlers.push(handler)
  }

  onParticipantUpdate(handler: ParticipantUpdateHandler): void {
    this.participantHandlers.push(handler)
  }

  sendText(jid: string, text: string, automated = false): void {
    this.logger.info({ jid, automated, preview: text.slice(0, 80) }, 'Mock sendText')
  }

  sendMentionText(jid: string, text: string, mentions: string[], automated = false): void {
    this.logger.info(
      { jid, mentions, automated, preview: text.slice(0, 80) },
      'Mock sendMentionText'
    )
  }

  resolvePhone(jid: string): string {
    return jidToPhone(jid)
  }

  async resolvePhoneAsync(_groupJid: string, senderJid: string): Promise<string> {
    return this.resolvePhone(senderJid)
  }

  getDisplayName(_jid: string): string | undefined {
    return undefined
  }

  async emitMessage(msg: IncomingMessage): Promise<void> {
    for (const handler of this.handlers) {
      await handler(msg)
    }
  }
}
