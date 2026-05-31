import { eq } from 'drizzle-orm'
import { CONTENT, parseLang } from '../../../content/index.js'
import type { CommandContext } from '../../../core/router.js'
import { db } from '../../../db/index.js'
import { groups } from '../../../db/schema.js'

export function handleMenu(ctx: CommandContext): void {
  const requestedLang = parseLang(ctx.args[0])
  const lang = requestedLang ?? ctx.lang
  const fb = CONTENT[lang].feedback

  if (requestedLang) {
    // Sem permissao para alterar o idioma do grupo
    if (!ctx.isOwner && !ctx.isBotAdmin) {
      ctx.reply(fb.langNoPermission)
      return
    }

    // Idioma ja esta configurado para o valor pedido
    if (requestedLang === ctx.lang) {
      ctx.reply(fb.langAlready)
      ctx.reply(CONTENT[lang].menu)
      return
    }

    // Salva a nova preferencia de idioma no banco
    db.update(groups)
      .set({ language: requestedLang, updatedAt: new Date() })
      .where(eq(groups.jid, ctx.groupJid))
      .run()

    ctx.reply(fb.langSet)
  }

  ctx.reply(CONTENT[lang].menu)
}
