import { START } from '../../../content/index.js'
import type { CommandContext } from '../../../core/commands.js'

export function handleStart(ctx: CommandContext): void {
  ctx.reply(START)
}
