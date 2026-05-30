/**
 * Interface abstrata do cliente WhatsApp -- src/core/waClient.ts
 */

import type { proto } from 'baileys'

export type IncomingMessage = proto.IWebMessageInfo

export type MessageHandler = (
  msg: IncomingMessage
) => void | Promise<void>

export interface WaClient {
  connect(): Promise<void>
  disconnect(): Promise<void>
  onMessage(handler: MessageHandler): void
  sendText(jid: string, text: string, automated?: boolean): void
  /**
   * Resolve o numero de telefone de qualquer JID.
   * Necessario porque o Baileys 7 usa formato @lid em grupos.
   * Ex: "184366386954410@lid" -> "5524999999999"
   */
  resolvePhone(jid: string): string
  /**
   * Resolve o telefone buscando groupMetadata quando nao esta no cache.
   * Async pois pode precisar de uma chamada de rede.
   */
  resolvePhoneAsync(groupJid: string, senderJid: string): Promise<string>
}
