/**
 * Comando !welcome -- src/modules/groups/commands/welcome.ts
 *
 * Ativa ou desativa mensagens automaticas de boas-vindas e adeus no grupo.
 * Apenas admins do bot podem usar.
 *
 * Uso:
 *   !welcome on  -- ativa mensagens de boas-vindas/adeus
 *   !welcome off -- desativa
 *
 * Aliases registrados em index.ts:
 *   !boasvindas (PT) / !bienvenida (ES)
 *
 * A resposta e sempre no idioma configurado do grupo (ctx.lang).
 * O comando funciona em qualquer idioma -- o alias usado nao importa.
 */

import { eq } from 'drizzle-orm'

import { env } from '../../../config/env.js'
import { CONTENT } from '../../../content/index.js'
import type { CommandContext } from '../../../core/router.js'
import { db } from '../../../db/index.js'
import { groups } from '../../../db/schema.js'

export function handleWelcome(ctx: CommandContext): void {
  // Apenas admins do bot (inclui owners)
  if (!ctx.isBotAdmin) {
    ctx.reply(CONTENT[ctx.lang].feedback.welcomeNoPermission)
    return
  }

  const sub = ctx.args[0]?.toLowerCase()

  if (sub !== 'on' && sub !== 'off') {
    ctx.reply(`Usage: ${env.BOT_PREFIX}welcome on | off`)
    return
  }

  const enabling = sub === 'on'
  const fb = CONTENT[ctx.lang].feedback

  // Consulta estado atual
  const existing = db.select().from(groups).where(eq(groups.jid, ctx.groupJid)).get()
  const alreadyEnabled = existing?.welcomeEnabled ?? false

  if (enabling && alreadyEnabled) {
    ctx.reply(fb.welcomeOnAlready)
    return
  }
  if (!enabling && !alreadyEnabled) {
    ctx.reply(fb.welcomeOffAlready)
    return
  }

  db.update(groups)
    .set({ welcomeEnabled: enabling, updatedAt: new Date() })
    .where(eq(groups.jid, ctx.groupJid))
    .run()

  ctx.reply(enabling ? fb.welcomeOn : fb.welcomeOff)
}
