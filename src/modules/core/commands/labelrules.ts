import { parseLang } from '../../../content/index.js'
import { getContentText } from '../../../content/provider.js'
import type { CommandContext } from '../../../core/commands.js'

export function handleLabelRules(ctx: CommandContext): void {
  const lang = parseLang(ctx.args[0]) ?? ctx.lang
  ctx.reply(getContentText('labelrules', lang, ctx.platform))
}
