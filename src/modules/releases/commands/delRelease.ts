/**
 * Comando !delrelease -- src/modules/releases/commands/delRelease.ts
 *
 * Remove um lancamento pelo ID. Apenas admins.
 * Uso: !delrelease 7
 */

import { eq } from 'drizzle-orm'

import { CONTENT } from '../../../content/index.js'
import type { CommandContext } from '../../../core/router.js'
import { db } from '../../../db/index.js'
import { releases } from '../../../db/schema.js'
import { env } from '../../../config/env.js'

export function handleDelRelease(ctx: CommandContext): void {
  if (!ctx.isBotAdmin) {
    ctx.reply(CONTENT[ctx.lang].feedback.welcomeNoPermission)
    return
  }

  const id = parseInt(ctx.args[0] ?? '', 10)
  if (isNaN(id)) {
    ctx.reply(`Usage: ${env.BOT_PREFIX}delrelease <id>`)
    return
  }

  const fb = CONTENT[ctx.lang].feedback

  const existing = db.select().from(releases).where(eq(releases.id, id)).get()
  if (!existing) {
    ctx.reply(fb.releaseNotFound.replace('{{id}}', String(id)))
    return
  }

  db.delete(releases).where(eq(releases.id, id)).run()

  ctx.reply(
    fb.releaseDeleted
      .replace('{{title}}', existing.title)
      .replace('{{artist}}', existing.artist)
      .replace('{{date}}', existing.date)
  )
}
