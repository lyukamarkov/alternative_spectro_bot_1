import { CONTENT, parseLang } from '../../../content/index.js'
import type { CommandContext } from '../../../core/router.js'

export function handleLabelRules(ctx: CommandContext): void {
  const lang = parseLang(ctx.args[0]) ?? ctx.lang
  ctx.reply(CONTENT[lang].labelrules)
}
