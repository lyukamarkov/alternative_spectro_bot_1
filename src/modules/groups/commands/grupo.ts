/**
 * Comando !grupo -- src/modules/groups/commands/grupo.ts
 *
 * Ativa ou desativa o bot em um grupo. Apenas donos podem usar.
 *
 * Uso:
 *   !grupo on  -- autoriza o grupo, bot comeca a operar
 *   !grupo off -- revoga a autorizacao, bot para de responder
 *
 * Por padrao todos os grupos ficam desativados. Mesmo que o bot seja
 * adicionado acidentalmente em um grupo, ele nao responde a nada ate
 * que um dono execute !grupo on naquele grupo.
 *
 * Excecao no router: !grupo on funciona mesmo em grupos nao autorizados
 * (caso contrario nao haveria como ativa-los). Qualquer outro comando
 * continua ignorado ate o grupo ser ativado.
 */

import { eq } from 'drizzle-orm'

import { env } from '../../../config/env.js'
import { CONTENT } from '../../../content/index.js'
import type { CommandContext } from '../../../core/router.js'
import { db } from '../../../db/index.js'
import { groups } from '../../../db/schema.js'

export function handleGrupo(ctx: CommandContext): void {
  // Verificacao de permissao: apenas donos
  if (!ctx.isOwner) {
    ctx.reply('Only bot owners can use this command.')
    return
  }

  const sub = ctx.args[0]?.toLowerCase()

  if (sub !== 'on' && sub !== 'off') {
    ctx.reply(`Usage: ${env.BOT_PREFIX}group on | off`)
    return
  }

  const enabling = sub === 'on'
  const fb = CONTENT[ctx.lang].feedback

  // Consulta o estado atual do grupo antes de agir
  const existing = db.select().from(groups).where(eq(groups.jid, ctx.groupJid)).get()
  const alreadyEnabled = existing?.enabled ?? false

  // Sem mudanca de estado -- avisa e encerra
  if (enabling && alreadyEnabled) {
    ctx.reply(fb.groupOnAlready)
    return
  }
  if (!enabling && !alreadyEnabled && existing) {
    ctx.reply(fb.groupOffAlready)
    return
  }

  const now = new Date()

  // Upsert: insere o grupo se nao existir, atualiza se ja existir
  db.insert(groups)
    .values({
      jid: ctx.groupJid,
      name: null,
      enabled: enabling,
      updatedBy: ctx.senderJid,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: groups.jid,
      set: {
        enabled: enabling,
        updatedBy: ctx.senderJid,
        updatedAt: now,
      },
    })
    .run()

  ctx.reply(enabling ? fb.groupOn : fb.groupOff)
}
