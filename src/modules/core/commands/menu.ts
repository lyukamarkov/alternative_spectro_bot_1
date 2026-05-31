import { eq } from 'drizzle-orm'
import { CONTENT, parseLang } from '../../../content/index.js'
import type { CommandContext } from '../../../core/router.js'
import { db } from '../../../db/index.js'
import { groups } from '../../../db/schema.js'

export function handleMenu(ctx: CommandContext): void {
  const requestedLang = parseLang(ctx.args[0])
  const lang = requestedLang ?? ctx.lang

  // Salva a preferencia de idioma no banco — so donos e admins podem alterar
  if (requestedLang && (ctx.isOwner || ctx.isBotAdmin)) {
    db.update(groups)
      .set({ language: requestedLang, updatedAt: new Date() })
      .where(eq(groups.jid, ctx.groupJid))
      .run()
  }

  ctx.reply(CONTENT[lang].menu)
}
