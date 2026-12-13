/**
 * Comando owner / dono -- src/modules/core/commands/ownerMenu.ts
 *
 * Exibe o menu exclusivo do proprietário (dono) do bot.
 * Controles globais de plataforma, calendário canônico, IA e comandos técnicos.
 */

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'

export function handleOwnerMenu(ctx: CommandContext): void {
  const content = CONTENT[ctx.lang]

  if (!ctx.isOwner) {
    ctx.reply(
      formatOperationalTextForPlatform(content.feedback.ownerOnly, ctx.platform)
    )
    return
  }

  ctx.reply(formatOperationalTextForPlatform(content.ownerMenu, ctx.platform))
}
