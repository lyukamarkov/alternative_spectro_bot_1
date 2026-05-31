import { START } from '../../../content/index.js'
import type { CommandContext } from '../../../core/router.js'

export function handleStart(ctx: CommandContext): void {
  ctx.reply(START)
}
