/**
 * Comando !clearreleases -- src/modules/releases/commands/clearReleases.ts
 *
 * Remove todos os lancamentos do banco. Apenas admins.
 * Uso: !clearreleases
 *
 * Util na virada de mes para limpar o calendario antigo.
 */

import { CONTENT } from '../../../content/index.js'
import type { CommandContext } from '../../../core/router.js'
import { db } from '../../../db/index.js'
import { releases } from '../../../db/schema.js'

export function handleClearReleases(ctx: CommandContext): void {
  if (!ctx.isBotAdmin) {
    ctx.reply(CONTENT[ctx.lang].feedback.welcomeNoPermission)
    return
  }

  const fb = CONTENT[ctx.lang].feedback

  const existing = db.select().from(releases).all()
  if (existing.length === 0) {
    ctx.reply(fb.releasesClearNone)
    return
  }

  db.delete(releases).run()
  ctx.reply(fb.releasesCleared.replace('{{count}}', String(existing.length)))
}
