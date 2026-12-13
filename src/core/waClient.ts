/**
 * Interface abstrata do cliente WhatsApp -- src/core/waClient.ts
 */

import type { proto } from 'baileys'
import type { MediaPayload } from './commands.js'

export type IncomingMessage = proto.IWebMessageInfo

export type MessageHandler = (msg: IncomingMessage) => void | Promise<void>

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
  sendText(jid: string, text: string, automated?: boolean): Promise<boolean>
  /** Envia midia (imagem, video, audio, documento) para um JID */
  sendMedia(
    jid: string,
    media: MediaPayload,
    automated?: boolean
  ): Promise<boolean>
  /** Envia mensagem com mencao (@mention). mentions = array de JIDs completos. */
  sendMentionText(
    jid: string,
    text: string,
    mentions: string[],
    automated?: boolean
  ): Promise<boolean>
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
  /**
   * Remove um participante de um grupo no WhatsApp.
   * Pode localizar por JID (ex: mencao) ou por numero de telefone.
   */
  removeGroupParticipant(
    groupJid: string,
    target: { jid?: string; phone?: string }
  ): Promise<RemoveGroupParticipantResult>
  /**
   * Obtem a lista de participantes de um grupo do WhatsApp.
   */
  getGroupParticipants(groupJid: string): Promise<GroupMemberInfo[]>
  /**
   * Retorna true se o JID informado pertence ao proprio bot conectado.
   */
  isBotJid?(jid: string): boolean
  /**
   * Apaga uma mensagem do WhatsApp para todos no grupo.
   */
  deleteMessage(groupJid: string, key: proto.IMessageKey): Promise<boolean>
  /**
   * Verifica se um numero de telefone possui conta ativa no WhatsApp.
   */
  checkWhatsAppNumber?(phone: string): Promise<WhatsAppCheckResult>
}

export type WhatsAppCheckResult =
  | { status: 'exists'; jid: string }
  | { status: 'not_found' }
  | { status: 'error'; reason: string }

export interface GroupMemberInfo {
  id: string
  phoneNumber?: string
  lid?: string
  admin?: 'admin' | 'superadmin' | null
}

export type RemoveGroupParticipantStatus =
  | 'success'
  | 'not_in_group'
  | 'bot_not_admin'
  | 'target_is_admin'
  | 'error'

export interface RemoveGroupParticipantResult {
  status: RemoveGroupParticipantStatus
  targetJid?: string
  targetPhone?: string
}
