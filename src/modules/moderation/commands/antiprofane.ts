/**
 * Comando antiprofane -- src/modules/moderation/commands/antiprofane.ts
 *
 * Ativa, desativa ou consulta o status do filtro anti-palavrao na conversa.
 * Uso:
 *   !antiprofane on
 *   !antiprofane off
 *   !antiprofane status
 */

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import { listCustomBadwords } from '../services/profanityEngine.js'
import {
  getProfanitySettings,
  setProfanitySettings,
} from '../services/profanitySettings.js'

export async function handleAntiprofane(ctx: CommandContext): Promise<void> {
  const fb = CONTENT[ctx.lang].feedback

  if (!ctx.isBotAdmin) {
    ctx.reply(formatOperationalTextForPlatform(fb.adminOnly, ctx.platform))
    return
  }

  const sub = ctx.args[0]?.toLowerCase()

  switch (sub) {
    case 'on': {
      await setProfanitySettings(ctx.platform, ctx.conversationId, {
        enabled: true,
        updatedBy: ctx.senderId,
      })
      ctx.reply(
        formatOperationalTextForPlatform(fb.antiprofaneEnabled, ctx.platform)
      )
      return
    }

    case 'off': {
      await setProfanitySettings(ctx.platform, ctx.conversationId, {
        enabled: false,
        updatedBy: ctx.senderId,
      })
      ctx.reply(
        formatOperationalTextForPlatform(fb.antiprofaneDisabled, ctx.platform)
      )
      return
    }

    case 'status': {
      const settings = await getProfanitySettings(
        ctx.platform,
        ctx.conversationId
      )
      const customWords = await listCustomBadwords()
      const statusStr = settings?.enabled ? 'ON' : 'OFF'
      const maxStr = String(settings?.maxStrikes ?? 3)
      const punishmentStr = settings?.punishment ?? 'kick'

      const msg = fb.antiprofaneStatus
        .replace('{{status}}', statusStr)
        .replace('{{max}}', maxStr)
        .replace('{{punishment}}', punishmentStr)
        .replace('{{customWords}}', String(customWords.length))

      ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
      return
    }

    default: {
      ctx.reply(
        formatOperationalTextForPlatform(fb.antiprofaneUsage, ctx.platform)
      )
      return
    }
  }
}
