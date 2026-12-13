/**
 * Comando !addartist -- src/modules/artists/commands/addArtist.ts
 *
 * Adiciona ou atualiza um artista no ranking. Apenas admins.
 * Uso: !addartist Artist Name | 30
 */

import { eq } from 'drizzle-orm'

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import { db } from '../../../db/index.js'
import { artists } from '../../../db/schema.js'
import { env } from '../../../config/env.js'

export function handleAddArtist(ctx: CommandContext): void {
  if (!ctx.isBotAdmin) {
    ctx.reply(
      formatOperationalTextForPlatform(
        CONTENT[ctx.lang].feedback.welcomeNoPermission,
        ctx.platform
      )
    )
    return
  }

  const raw = ctx.args.join(' ')
  const parts = raw.split('|').map((s) => s.trim())

  if (parts.length < 2 || !parts[0] || !parts[1]) {
    ctx.reply(`Usage: ${env.BOT_PREFIX}addartist Name | releases_count`)
    return
  }

  const name = parts[0]
  const count = parseInt(parts[1], 10)

  if (isNaN(count) || count < 0) {
    ctx.reply('Invalid releases count. Must be a positive number.')
    return
  }

  const fb = CONTENT[ctx.lang].feedback
  const now = new Date()

  const existing = db.select().from(artists).where(eq(artists.name, name)).get()

  if (existing) {
    db.update(artists)
      .set({ releasesCount: count, updatedAt: now })
      .where(eq(artists.name, name))
      .run()
    ctx.reply(
      fb.artistUpdated
        .replace('{{name}}', name)
        .replace('{{count}}', String(count))
    )
  } else {
    db.insert(artists)
      .values({ name, releasesCount: count, createdAt: now, updatedAt: now })
      .run()
    ctx.reply(
      fb.artistAdded
        .replace('{{name}}', name)
        .replace('{{count}}', String(count))
    )
  }
}
