import { CONTENT, parseLang } from '../../../content/index.js'
import { setChannelLanguage } from '../../../core/channelSettings.js'
import type { CommandContext } from '../../../core/commands.js'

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
    setChannelLanguage(ctx.platform, ctx.conversationId, requestedLang, ctx.senderId)

    ctx.reply(fb.langSet)
  }

  ctx.reply(CONTENT[lang].menu)
}
