/**
 * Comando !delartist -- src/modules/artists/commands/delArtist.ts
 *
 * Remove um artista do ranking. Apenas admins.
 * Uso: !delartist Artist Name
 */

import { eq } from 'drizzle-orm'

import { CONTENT } from '../../../content/index.js'
import type { CommandContext } from '../../../core/commands.js'
import { db } from '../../../db/index.js'
import { artists } from '../../../db/schema.js'
import { env } from '../../../config/env.js'

export function handleDelArtist(ctx: CommandContext): void {
  if (!ctx.isBotAdmin) {
    ctx.reply(CONTENT[ctx.lang].feedback.welcomeNoPermission)
    return
  }

  const name = ctx.args.join(' ').trim()

  if (!name) {
    ctx.reply(`Usage: ${env.BOT_PREFIX}delartist Artist Name`)
    return
  }

  const fb = CONTENT[ctx.lang].feedback

  const existing = db.select().from(artists).where(eq(artists.name, name)).get()
  if (!existing) {
    ctx.reply(fb.artistNotFound.replace('{{name}}', name))
    return
  }

  db.delete(artists).where(eq(artists.name, name)).run()
  ctx.reply(fb.artistDeleted.replace('{{name}}', name))
}
