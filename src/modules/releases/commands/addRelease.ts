/**
 * Comando addrelease -- src/modules/releases/commands/addRelease.ts
 *
 * Adiciona um lancamento ao calendario. Apenas admins.
 * Uso: <prefix>addrelease 2026-06-15 | Track Title | Artist Name
 *
 * Nao permite duplicatas com mesmo titulo e data.
 * Auto-sync: incrementa o contador de releases de cada artista no ranking.
 */

import { and, eq } from 'drizzle-orm'

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import { db } from '../../../db/index.js'
import { artists, releases } from '../../../db/schema.js'
import { env } from '../../../config/env.js'
import { parseArtistNames } from '../../artists/utils.js'
import { isReleaseCalendarConfigured } from '../calendarStore.js'

export function handleAddRelease(ctx: CommandContext): void {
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

  const raw = ctx.args.join(' ')
  const parts = raw.split('|').map((s) => s.trim())

  if (parts.length < 3 || !parts[0] || !parts[1] || !parts[2]) {
    ctx.reply(`Usage: ${env.BOT_PREFIX}addrelease YYYY-MM-DD | Title | Artist`)
    return
  }

  const [date, title, artist] = parts as [string, string, string]

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    ctx.reply('Invalid date format. Use YYYY-MM-DD (ex: 2026-06-15).')
    return
  }

  const fb = CONTENT[ctx.lang].feedback

  // Verifica duplicata por data + titulo
  const existing = db
    .select()
    .from(releases)
    .where(and(eq(releases.date, date), eq(releases.title, title)))
    .get()

  if (existing) {
    ctx.reply(
      fb.releaseAlreadyExists
        .replace('{{title}}', title)
        .replace('{{date}}', date)
    )
    return
  }

  const now = new Date()

  // Insere o release
  const row = db
    .insert(releases)
    .values({ date, title, artist, createdAt: now, updatedAt: now })
    .returning({ id: releases.id })
    .get()

  // Auto-sync: incrementa contador de cada artista no ranking
  const names = parseArtistNames(artist)
  for (const name of names) {
    const artistRow = db
      .select()
      .from(artists)
      .where(eq(artists.name, name))
      .get()
    if (artistRow) {
      db.update(artists)
        .set({ releasesCount: artistRow.releasesCount + 1, updatedAt: now })
        .where(eq(artists.name, name))
        .run()
    } else {
      // Artista novo — cria com 1 release
      db.insert(artists)
        .values({ name, releasesCount: 1, createdAt: now, updatedAt: now })
        .run()
    }
  }

  ctx.reply(
    fb.releaseAdded
      .replace('{{id}}', String(row.id))
      .replace('{{title}}', title)
      .replace('{{artist}}', artist)
      .replace('{{date}}', date)
  )
}
