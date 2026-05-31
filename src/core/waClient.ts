/**
 * Interface abstrata do cliente WhatsApp -- src/core/waClient.ts
 */

import type { proto } from 'baileys'

export type IncomingMessage = proto.IWebMessageInfo

export type MessageHandler = (
  msg: IncomingMessage
) => void | Promise<void>

/** Evento disparado quando participantes entram ou saem de um grupo */
export interface ParticipantUpdate {
  /** JID do grupo */
  groupJid: string
  /** JIDs dos participantes afetados */
  participants: string[]
  /** Acao ocorrida */
  action: 'add' | 'remove' | 'leave' | 'promote' | 'demote'
}

export type ParticipantUpdateHandler = (
  update: ParticipantUpdate
) => void | Promise<void>

export interface WaClient {
  connect(): Promise<void>
  disconnect(): Promise<void>
  onMessage(handler: MessageHandler): void
  /** Registra handler para eventos de entrada/saida de participantes em grupos */
  onParticipantUpdate(handler: ParticipantUpdateHandler): void
  sendText(jid: string, text: string, automated?: boolean): void
  /** Envia mensagem com mencao (@mention). mentions = array de JIDs completos. */
  sendMentionText(jid: string, text: string, mentions: string[], automated?: boolean): void
  /**
   * Resolve o numero de telefone de qualquer JID.
   * Necessario porque o Baileys 7 usa formato @lid em grupos.
   */
  resolvePhone(jid: string): string
  resolvePhoneAsync(groupJid: string, senderJid: string): Promise<string>
  /**
   * Retorna o nome de exibicao (pushName) de um participante, se disponivel no cache.
   * Populado automaticamente a medida que mensagens chegam.
   */
  getDisplayName(jid: string): string | undefined
}
