/**
 * Comando admin / adm -- src/modules/core/commands/adminMenu.ts
 *
 * Exibe o menu dedicado a administradores do bot/grupo.
 * Apenas admins e donos podem visualizar.
 * Se o autor for dono, exibe também um hint para o menu !owner.
 */

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'

export function handleAdminMenu(ctx: CommandContext): void {
  const content = CONTENT[ctx.lang]

  if (!ctx.isBotAdmin) {
    ctx.reply(
      formatOperationalTextForPlatform(content.feedback.adminOnly, ctx.platform)
    )
    return
  }

  let text = content.adminMenu
  if (ctx.isOwner) {
    text += `\n\n${content.adminOwnerHint}`
  }

  ctx.reply(formatOperationalTextForPlatform(text, ctx.platform))
}
