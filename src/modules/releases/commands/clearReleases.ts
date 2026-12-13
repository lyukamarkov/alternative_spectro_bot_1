/**
 * Comando clearreleases -- src/modules/releases/commands/clearReleases.ts
 *
 * Remove releases em lote. Apenas admins.
 *
 * Uso:
 *   <prefix>clearreleases           -- remove TODOS os releases
 *   <prefix>clearreleases 2026-06   -- remove todos os releases de junho 2026
 */

import { like, sql } from 'drizzle-orm'
import { decrementArtistCounts } from '../../artists/utils.js'

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import { db } from '../../../db/index.js'
import { releases } from '../../../db/schema.js'
import { env } from '../../../config/env.js'
import { isReleaseCalendarConfigured } from '../calendarStore.js'

export function handleClearReleases(ctx: CommandContext): void {
  if (!ctx.isBotAdmin) {
    ctx.reply(
      formatOperationalTextForPlatform(
        CONTENT[ctx.lang].feedback.welcomeNoPermission,
        ctx.platform
      )
    )
    return
  }

  if (isReleaseCalendarConfigured()) {
    ctx.reply(
      `Releases are managed by the official calendar. Use ${env.BOT_PREFIX}releases update.`
    )
    return
  }

  const fb = CONTENT[ctx.lang].feedback
  const month = ctx.args[0]?.trim()

  // Modo: limpar mes especifico (ex: 2026-06)
  if (month) {
    if (!/^\d{4}-\d{2}$/.test(month)) {
      ctx.reply(`Usage: ${env.BOT_PREFIX}clearreleases [YYYY-MM]`)
      return
    }

    const rows = db
      .select()
      .from(releases)
      .where(like(releases.date, `${month}-%`))
      .all()

    if (rows.length === 0) {
      ctx.reply(fb.releasesMonthNone.replace('{{month}}', month))
      return
    }

    db.delete(releases)
      .where(like(releases.date, `${month}-%`))
      .run()
    for (const r of rows) decrementArtistCounts(r.artist)
    ctx.reply(
      fb.releasesMonthCleared
        .replace('{{count}}', String(rows.length))
        .replace('{{month}}', month)
    )
    return
  }

  // Modo: limpar tudo
  const all = db.select().from(releases).all()
  if (all.length === 0) {
    ctx.reply(fb.releasesClearNone)
    return
  }

  for (const r of all) decrementArtistCounts(r.artist)
  db.delete(releases).run()
  // Reseta o contador de ID para comecar do 1 novamente
  db.run(sql`DELETE FROM sqlite_sequence WHERE name = 'releases'`)
  ctx.reply(fb.releasesCleared.replace('{{count}}', String(all.length)))
}
