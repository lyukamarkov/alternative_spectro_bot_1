import { CONTENT } from '../../../content/index.js'
import type { CommandContext } from '../../../core/router.js'

export function handleHelp(ctx: CommandContext): void {
  ctx.reply(CONTENT.us.menu)
}
