/**
 * Roteador de comandos — src/core/router.ts
 *
 * Toda mensagem recebida passa pelo Router. Ele decide:
 *   1. Esta e uma mensagem de grupo? (ignora PV e broadcasts)
 *   2. O grupo esta autorizado a operar? (ou e um comando especial de dono)
 *   3. A mensagem comeca com o prefixo de comando (!)?
 *   4. O comando existe?
 *   5. O remetente tem permissao para executar este comando?
 *
 * Se todas as verificacoes passarem, o handler do comando e chamado com
 * um CommandContext que ja traz tudo que o handler precisa: JIDs, texto,
 * argumentos, flags de permissao e uma funcao reply() pronta para usar.
 */

import type { Logger } from 'pino'

import { env } from '../config/env.js'
import type { Lang } from '../content/index.js'
import { db } from '../db/index.js'
import { groups } from '../db/schema.js'
import { isBotAdmin, isOwner } from './permissions.js'
import type { IncomingMessage, WaClient } from './waClient.js'
import { eq } from 'drizzle-orm'


// ---------------------------------------------------------------------------
// Rate Limiter simples (janela deslizante de 1 minuto por JID)
// ---------------------------------------------------------------------------

class RateLimiter {
  private readonly counts = new Map<string, { count: number; windowStart: number }>()
  private readonly maxPerMin: number

  constructor(maxPerMin: number) {
    this.maxPerMin = maxPerMin
  }

  /** Retorna true se a requisicao deve ser bloqueada */
  isBlocked(jid: string): boolean {
    const now = Date.now()
    const entry = this.counts.get(jid)

    if (!entry || now - entry.windowStart > 60_000) {
      this.counts.set(jid, { count: 1, windowStart: now })
      return false
    }

    if (entry.count >= this.maxPerMin) return true

    entry.count++
    return false
  }
}

// ---------------------------------------------------------------------------
// Tipos publicos
// ---------------------------------------------------------------------------

/**
 * Contexto passado para cada handler de comando.
 * O handler recebe tudo que precisa aqui — nunca acessa msg diretamente.
 */
export interface CommandContext {
  /** JID do grupo onde o comando foi enviado */
  groupJid: string
  /** JID de quem enviou o comando */
  senderJid: string
  /** Texto completo da mensagem (ex: "!grupo on") */
  text: string
  /** Nome do comando sem o prefixo (ex: "grupo") */
  command: string
  /** Argumentos apos o comando (ex: ["on"]) */
  args: string[]
  /** true se o remetente e dono do bot */
  isOwner: boolean
  /** true se o remetente e admin ou dono do bot */
  isBotAdmin: boolean
  /** Idioma preferido do grupo (salvo no banco via !menu br/us/es) */
  lang: Lang
  /** Envia uma resposta de texto para o grupo — passa pela fila anti-ban */
  reply: (text: string) => void
}

/** Tipo de um handler de comando */
export type CommandHandler = (ctx: CommandContext) => void | Promise<void>

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

export class Router {
  private readonly logger: Logger
  private readonly commands = new Map<string, CommandHandler>()
  private readonly rateLimiter = new RateLimiter(env.RATE_LIMIT_PER_JID_PER_MIN)

  constructor(logger: Logger) {
    this.logger = logger.child({ module: 'router' })
  }

  /**
   * Registra um comando.
   * @param name    - Nome do comando sem prefixo (ex: "ping", "grupo")
   * @param handler - Funcao chamada quando o comando e reconhecido
   */
  register(name: string, handler: CommandHandler): void {
    this.commands.set(name.toLowerCase(), handler)
    this.logger.debug({ command: name }, 'Comando registrado')
  }

  /**
   * Processa uma mensagem recebida.
   * Chamado pelo BaileysClient para cada mensagem do tipo 'notify'.
   */
  async handle(msg: IncomingMessage, client: WaClient): Promise<void> {
    // ------------------------------------------------------------------
    // 1. Validacao basica
    // ------------------------------------------------------------------
    if (!msg.key || !msg.message) return

    // So atendemos mensagens de grupos (terminam com @g.us)
    const groupJid = msg.key.remoteJid ?? ''
    if (!groupJid.endsWith('@g.us')) return

    // JID de quem enviou (em grupos, esta em participant)
    const senderJid = msg.key.participant ?? ''
    if (!senderJid) return

    // Ignora mensagens proprias (enviadas pelo proprio bot)
    if (msg.key.fromMe) return

    // ------------------------------------------------------------------
    // 2. Extrair texto
    // ------------------------------------------------------------------
    const text =
      msg.message.conversation ??
      msg.message.extendedTextMessage?.text ??
      ''

    if (!text.startsWith(env.BOT_PREFIX)) return

    // ------------------------------------------------------------------
    // 3. Parsear comando e argumentos
    //    Ex: "!grupo on" -> command="grupo", args=["on"]
    // ------------------------------------------------------------------
    const parts = text.slice(env.BOT_PREFIX.length).trim().split(/\s+/)
    const command = parts[0]?.toLowerCase() ?? ''
    const args = parts.slice(1)

    if (!command) return

    // ------------------------------------------------------------------
    // 3.5 Rate limit por JID
    // ------------------------------------------------------------------
    if (this.rateLimiter.isBlocked(senderJid)) {
      this.logger.debug({ senderJid, command }, 'Rate limit excedido -- ignorado')
      return
    }

    // ------------------------------------------------------------------
    // 4. Verificar autorizacao do grupo
    //
    //    Excecao: "!grupo on" funciona em qualquer grupo, mas so para donos.
    //    E assim que um novo grupo e ativado.
    // ------------------------------------------------------------------
    // Resolve o numero de telefone do remetente antes de checar permissoes.
    // Necessario porque em grupos o Baileys 7 usa @lid em vez de @s.whatsapp.net.
    const senderPhone = await client.resolvePhoneAsync(groupJid, senderJid)

    const senderIsOwner = isOwner(senderPhone || senderJid)
    const isGroupCommand = command === 'group'

    const groupRow = db.select().from(groups).where(eq(groups.jid, groupJid)).all()
    const groupEnabled = groupRow[0]?.enabled ?? false
    const groupLang = (groupRow[0]?.language ?? 'us') as Lang

    if (!groupEnabled) {
      if (isGroupCommand && senderIsOwner) {
        // Permite somente !grupo (on/off) de donos em grupos nao autorizados
      } else {
        return // Grupo nao autorizado — ignora silenciosamente
      }
    }

    // ------------------------------------------------------------------
    // 5. Verificar se o comando existe
    // ------------------------------------------------------------------
    const handler = this.commands.get(command)
    if (!handler) {
      // Comando desconhecido — ignora silenciosamente (nao polui o grupo)
      this.logger.debug({ command, senderJid }, 'Comando desconhecido ignorado')
      return
    }

    // ------------------------------------------------------------------
    // 6. Montar contexto e despachar
    // ------------------------------------------------------------------
    const ctx: CommandContext = {
      groupJid,
      senderJid,
      text,
      command,
      args,
      lang: groupLang,
      isOwner: senderIsOwner,
      isBotAdmin: isBotAdmin(senderPhone || senderJid),
      reply: (replyText: string) => client.sendText(groupJid, replyText),
    }

    this.logger.info(
      { command, args, senderJid, groupJid },
      'Executando comando'
    )

    try {
      await handler(ctx)
    } catch (err) {
      this.logger.error({ err, command }, 'Erro no handler de comando')
    }
  }
}
