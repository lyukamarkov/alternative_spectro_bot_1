/**
 * Comando delrelease -- src/modules/releases/commands/delRelease.ts
 *
 * Remove um lancamento. Apenas admins.
 *
 * Uso:
 *   <prefix>delrelease 7              -- por ID
 *   <prefix>delrelease HYPERSONIC FUNK -- por titulo (busca case-insensitive)
 *
 * Se o titulo corresponder a mais de um release, lista os IDs para o admin escolher.
 */

import { eq, like } from 'drizzle-orm'

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import { db } from '../../../db/index.js'
import { releases } from '../../../db/schema.js'
import { env } from '../../../config/env.js'
import { decrementArtistCounts } from '../../artists/utils.js'
import { isReleaseCalendarConfigured } from '../calendarStore.js'

export function handleDelRelease(ctx: CommandContext): void {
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

  const input = ctx.args.join(' ').trim()

  if (!input) {
    ctx.reply(`Usage: ${env.BOT_PREFIX}delrelease <id> or <title>`)
    return
  }

  const fb = CONTENT[ctx.lang].feedback

  // Tenta interpretar como ID numerico
  const id = parseInt(input, 10)

  if (!isNaN(id) && String(id) === input) {
    // Delecao por ID
    const existing = db.select().from(releases).where(eq(releases.id, id)).get()
    if (!existing) {
      ctx.reply(fb.releaseNotFound.replace('{{id}}', String(id)))
      return
    }
    db.delete(releases).where(eq(releases.id, id)).run()
    decrementArtistCounts(existing.artist)
    ctx.reply(
      fb.releaseDeleted
        .replace('{{title}}', existing.title)
        .replace('{{artist}}', existing.artist)
        .replace('{{date}}', existing.date)
    )
    return
  }

  // Busca por titulo (case-insensitive, correspondencia exata normalizada)
  const matches = db
    .select()
    .from(releases)
    .where(like(releases.title, input.toUpperCase()))
    .all()

  // Fallback: busca parcial se nao encontrou exata
  const rows =
    matches.length > 0
      ? matches
      : db
          .select()
          .from(releases)
          .where(like(releases.title, `%${input.toUpperCase()}%`))
          .all()

  if (rows.length === 0) {
    ctx.reply(fb.releaseNotFound.replace('{{id}}', `"${input}"`))
    return
  }

  if (rows.length > 1) {
    const list = rows.map((r) => `#${r.id} - ${r.title} (${r.date})`).join('\n')
    ctx.reply(fb.releaseMultipleFound.replace('{{list}}', list))
    return
  }

  const row = rows[0]!
  db.delete(releases).where(eq(releases.id, row.id)).run()
  decrementArtistCounts(row.artist)
  ctx.reply(
    fb.releaseDeleted
      .replace('{{title}}', row.title)
      .replace('{{artist}}', row.artist)
      .replace('{{date}}', row.date)
  )
}
