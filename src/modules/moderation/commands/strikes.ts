/**
 * Comandos strikes e clearstrikes -- src/modules/moderation/commands/strikes.ts
 *
 * Consulta e zera advertencias de membros na conversa.
 * Uso:
 *   !strikes @usuario | telefone
 *   !clearstrikes @usuario | telefone
 */

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import { clearStrikes, getStrikes } from '../services/strikeService.js'

function extractTarget(ctx: CommandContext): string {
  if (ctx.mentions?.[0]) {
    return ctx.mentions[0]
  }

  if (ctx.quotedSenderId) {
    return ctx.quotedSenderId
  }

  const rawArg = ctx.args[0]
  if (rawArg) {
    return rawArg.replace(/[^\w@.-]/g, '')
  }

  return ''
}

export async function handleStrikes(ctx: CommandContext): Promise<void> {
  const fb = CONTENT[ctx.lang].feedback

  if (!ctx.isBotAdmin) {
    ctx.reply(formatOperationalTextForPlatform(fb.adminOnly, ctx.platform))
    return
  }

  const target = extractTarget(ctx)
  if (!target) {
    ctx.reply(
      formatOperationalTextForPlatform(
        `Uso: *${ctx.command} @usuario*`,
        ctx.platform
      )
    )
    return
  }

  const count = await getStrikes(ctx.platform, ctx.conversationId, target)
  const displayTarget = target.includes('@')
    ? `@${target.split('@')[0]}`
    : target

  const msg = fb.strikesStatus
    .replace('{{target}}', displayTarget)
    .replace('{{strikes}}', String(count))
    .replace('{{max}}', '3')

  ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
}

export async function handleClearStrikes(ctx: CommandContext): Promise<void> {
  const fb = CONTENT[ctx.lang].feedback

  if (!ctx.isBotAdmin) {
    ctx.reply(formatOperationalTextForPlatform(fb.adminOnly, ctx.platform))
    return
  }

  const target = extractTarget(ctx)
  if (!target) {
    ctx.reply(
      formatOperationalTextForPlatform(
        `Uso: *${ctx.command} @usuario*`,
        ctx.platform
      )
    )
    return
  }

  await clearStrikes(ctx.platform, ctx.conversationId, target)
  const displayTarget = target.includes('@')
    ? `@${target.split('@')[0]}`
    : target

  const msg = fb.strikesCleared.replace('{{target}}', displayTarget)
  ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
}
