/**
 * Comando /groupid -- src/modules/groups/commands/groupid.ts
 *
 * Printa o JID do grupo atual. Apenas owners.
 * Util para configurar RUZ_GROUP_ID no .env quando o bot
 * for adicionado ao grupo oficial da Ruz Records.
 *
 * Uso: /groupid
 */

import type { CommandContext } from '../../../core/router.js'

export function handleGroupId(ctx: CommandContext): void {
  if (!ctx.isOwner) {
    ctx.reply('Only bot owners can use this command.')
    return
  }

  ctx.reply(
    `*Group JID*\n\n` +
    `\`${ctx.groupJid}\`\n\n` +
    `Copy this value and set it as RUZ_GROUP_ID in your .env file.`
  )
}
