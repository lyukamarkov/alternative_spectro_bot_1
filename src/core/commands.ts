/**
 * Contratos compartilhados de comandos.
 *
 * Handlers de comandos dependem destes tipos, nao do adaptador de canal
 * que recebeu a mensagem. Isso permite manter os comandos reutilizaveis
 * entre WhatsApp, Discord e outros canais futuros.
 */

import type { Lang } from '../content/index.js'

export type ChatPlatform = 'whatsapp' | 'discord'

export interface MediaPayload {
  type: 'image' | 'video' | 'audio' | 'document'
  buffer: Buffer
  mimetype?: string
  caption?: string
  fileName?: string
}

export interface IncomingCommand {
  /** Canal de origem da mensagem */
  platform: ChatPlatform
  /** Identificador da conversa no canal de origem */
  conversationId: string
  /** Identificador do servidor, quando o canal tiver esse conceito */
  guildId?: string
  /** Nome humano da conversa/canal, quando o adaptador souber informar */
  conversationName?: string
  /** Identificador do autor da mensagem no canal de origem */
  senderId: string
  /** Identificador usado para checagem de permissao */
  permissionId: string
  /** Cargos do remetente no canal de origem, quando existirem */
  permissionRoleIds?: string[]
  /** Nome de exibicao do autor da mensagem, quando disponivel */
  senderName?: string
  /** true quando a mensagem veio de chat privado (DM/PV) */
  isDirectMessage?: boolean
  /** Texto completo da mensagem recebida */
  text: string
  /** Se o canal/conversa esta autorizado a operar */
  enabled: boolean
  /** Idioma preferido da conversa */
  lang: Lang
  /** Envia uma resposta pelo mesmo canal de origem */
  reply: (text: string) => void
  /** Envia uma resposta de midia pelo mesmo canal de origem */
  replyMedia?: (media: MediaPayload) => Promise<boolean>
  /** Identificadores de usuarios mencionados na mensagem (@mention) */
  mentions?: string[]
  /** Identificador do autor da mensagem citada/respondida, se houver */
  quotedSenderId?: string
  /** Comando implicito quando o modo auto-chat sem prefixo esta ativo */
  implicitCommand?: 'sai'
}

/**
 * Contexto passado para cada handler de comando.
 * O handler recebe tudo que precisa aqui e nunca acessa a mensagem bruta.
 */
export interface CommandContext {
  /** Canal de origem do comando */
  platform: ChatPlatform
  /** Identificador da conversa; alias neutro de groupJid */
  conversationId: string
  /** Identificador do servidor, quando o canal tiver esse conceito */
  guildId?: string
  /** Nome humano da conversa/canal, quando disponivel */
  conversationName?: string
  /** Identificador do remetente; alias neutro de senderJid */
  senderId: string
  /** JID/ID da conversa onde o comando foi enviado */
  groupJid: string
  /** JID/ID de quem enviou o comando */
  senderJid: string
  /** Nome de exibicao do remetente, quando disponivel */
  senderName?: string
  /** true quando o comando foi enviado em chat privado (DM/PV) */
  isDirectMessage?: boolean
  /** Texto completo da mensagem (ex: "<prefix>group on") */
  text: string
  /** Nome do comando sem o prefixo (ex: "group") */
  command: string
  /** Argumentos apos o comando (ex: ["on"]) */
  args: string[]
  /** true se o remetente e dono do bot */
  isOwner: boolean
  /** true se o remetente e admin ou dono do bot */
  isBotAdmin: boolean
  /** Idioma preferido da conversa */
  lang: Lang
  /** Envia uma resposta pelo canal de origem */
  reply: (text: string) => void
  /** Envia uma resposta de midia pelo canal de origem */
  replyMedia?: (media: MediaPayload) => Promise<boolean>
  /** Identificadores de usuarios mencionados na mensagem (@mention) */
  mentions?: string[]
  /** Identificador do autor da mensagem citada/respondida, se houver */
  quotedSenderId?: string
  /** true quando acionado automaticamente sem o prefixo de comando */
  autoTriggered?: boolean
}

export type CommandHandler = (ctx: CommandContext) => void | Promise<void>
