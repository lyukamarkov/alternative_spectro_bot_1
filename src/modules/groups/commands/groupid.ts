/**
 * Comando groupid -- src/modules/groups/commands/groupid.ts
 *
 * Printa o JID do grupo atual. Apenas owners.
 * Util para configurar RUZ_GROUP_ID no .env quando o bot
 * for adicionado ao grupo oficial da Ruz Records.
 *
 * Uso: <prefix>groupid
 */

import type { CommandContext } from '../../../core/commands.js'

export function handleGroupId(ctx: CommandContext): void {
  if (!ctx.isOwner) {
    ctx.reply('Only bot owners can use this command.')
    return
  }

  if (ctx.platform === 'discord') {
    ctx.reply(
      `*Discord Channel ID*\n\n` +
        `\`${ctx.conversationId}\`\n\n` +
        `*Discord Guild ID*\n\n` +
        `\`${ctx.guildId ?? 'unknown'}\``
    )
    return
  }

  ctx.reply(`*Group JID*\n\n` + `\`${ctx.groupJid}\``)
}
