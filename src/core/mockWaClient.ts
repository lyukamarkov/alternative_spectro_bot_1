/**
 * Cliente WhatsApp mock.
 *
 * Usado quando WA_CLIENT=mock para validar o bot sem abrir sessao Baileys.
 */

import type { proto } from 'baileys'
import type { Logger } from 'pino'

import { jidToPhone } from './permissions.js'
import type { MediaPayload } from './commands.js'
import type {
  GroupMemberInfo,
  IncomingMessage,
  MessageHandler,
  ParticipantUpdateHandler,
  RemoveGroupParticipantResult,
  WaClient,
  WhatsAppCheckResult,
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
    this.logger.info(
      'WA_CLIENT=mock ativo -- conexao WhatsApp real desabilitada'
    )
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

  async sendText(
    jid: string,
    text: string,
    automated = false
  ): Promise<boolean> {
    this.logger.info(
      { jid, automated, preview: text.slice(0, 80) },
      'Mock sendText'
    )
    return true
  }

  async sendMedia(
    jid: string,
    media: MediaPayload,
    automated = false
  ): Promise<boolean> {
    this.logger.info(
      { jid, automated, type: media.type, caption: media.caption },
      'Mock sendMedia'
    )
    return true
  }

  async sendMentionText(
    jid: string,
    text: string,
    mentions: string[],
    automated = false
  ): Promise<boolean> {
    this.logger.info(
      { jid, mentions, automated, preview: text.slice(0, 80) },
      'Mock sendMentionText'
    )
    return true
  }

  resolvePhone(jid: string): string {
    return jidToPhone(jid)
  }

  async resolvePhoneAsync(
    _groupJid: string,
    senderJid: string
  ): Promise<string> {
    return this.resolvePhone(senderJid)
  }

  getDisplayName(_jid: string): string | undefined {
    return undefined
  }

  mockRemoveResult?: RemoveGroupParticipantResult

  async removeGroupParticipant(
    groupJid: string,
    target: { jid?: string; phone?: string }
  ): Promise<RemoveGroupParticipantResult> {
    this.logger.info({ groupJid, target }, 'Mock removeGroupParticipant')
    if (this.mockRemoveResult) {
      return this.mockRemoveResult
    }
    return {
      status: 'success',
      targetJid: target.jid ?? (target.phone ? `${target.phone}@s.whatsapp.net` : undefined),
      targetPhone: target.phone ?? (target.jid ? jidToPhone(target.jid) : undefined),
    }
  }

  mockParticipants: GroupMemberInfo[] = []

  async getGroupParticipants(_groupJid: string): Promise<GroupMemberInfo[]> {
    return this.mockParticipants
  }

  deletedMessages: Array<{ groupJid: string; key: proto.IMessageKey }> = []

  async deleteMessage(
    groupJid: string,
    key: proto.IMessageKey
  ): Promise<boolean> {
    this.logger.info({ groupJid, key }, 'Mock deleteMessage')
    this.deletedMessages.push({ groupJid, key })
    return true
  }

  mockCheckResult?:
    | WhatsAppCheckResult
    | ((phone: string) => WhatsAppCheckResult | Promise<WhatsAppCheckResult>)

  async checkWhatsAppNumber(phone: string): Promise<WhatsAppCheckResult> {
    if (this.mockCheckResult) {
      return typeof this.mockCheckResult === 'function'
        ? await this.mockCheckResult(phone)
        : this.mockCheckResult
    }
    const clean = phone.replace(/\D/g, '')
    if (!clean) return { status: 'not_found' }
    return { status: 'exists', jid: `${clean}@s.whatsapp.net` }
  }

  async emitMessage(msg: IncomingMessage): Promise<void> {
    for (const handler of this.handlers) {
      await handler(msg)
    }
  }
}
