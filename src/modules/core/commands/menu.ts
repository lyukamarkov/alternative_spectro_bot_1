import { CONTENT, parseLang } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import { setChannelLanguage } from '../../../core/channelSettings.js'
import type { CommandContext } from '../../../core/commands.js'

function renderMenu(ctx: CommandContext, lang: 'us' | 'es' | 'br'): string {
  let text = CONTENT[lang].menu
  if (ctx.isOwner) {
    text += `\n\n${CONTENT[lang].menuOwnerHint}`
  } else if (ctx.isBotAdmin) {
    text += `\n\n${CONTENT[lang].menuAdminHint}`
  }
  return text
}

export function handleMenu(ctx: CommandContext): void {
  const requestedLang = parseLang(ctx.args[0])
  const lang = requestedLang ?? ctx.lang
  const fb = CONTENT[lang].feedback

  if (requestedLang) {
    // Sem permissao para alterar o idioma do grupo
    if (!ctx.isOwner && !ctx.isBotAdmin) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.langNoPermission, ctx.platform)
      )
      return
    }

    // Idioma ja esta configurado para o valor pedido
    if (requestedLang === ctx.lang) {
      ctx.reply(formatOperationalTextForPlatform(fb.langAlready, ctx.platform))
      ctx.reply(
        formatOperationalTextForPlatform(renderMenu(ctx, lang), ctx.platform)
      )
      return
    }

    // Salva a nova preferencia de idioma no banco
    setChannelLanguage(
      ctx.platform,
      ctx.conversationId,
      requestedLang,
      ctx.senderId
    )

    ctx.reply(formatOperationalTextForPlatform(fb.langSet, ctx.platform))
  }

  ctx.reply(formatOperationalTextForPlatform(renderMenu(ctx, lang), ctx.platform))
}
