/**
 * Comando !help -- src/modules/core/commands/help.ts
 *
 * Lista todos os comandos disponiveis com uma descricao de cada um.
 * Membros comuns veem apenas os comandos publicos.
 * Admins e owners veem tambem a secao de comandos admin.
 *
 * A resposta e sempre no idioma configurado do grupo (ctx.lang).
 */

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'

export function handleHelp(ctx: CommandContext): void {
  const c = CONTENT[ctx.lang]

  if (ctx.isBotAdmin) {
    // Admins e owners: comandos publicos + secao admin em uma unica mensagem
    ctx.reply(
      formatOperationalTextForPlatform(
        c.help + '\n' + c.adminHelp,
        ctx.platform
      )
    )
  } else {
    ctx.reply(formatOperationalTextForPlatform(c.help, ctx.platform))
  }
}
