/**
 * Comando de controle global de plataforma -- src/modules/platform/commands/platformToggle.ts
 *
 * Permite que donos e admins autorizados liguem ou desliguem o bot globalmente
 * em uma plataforma (WhatsApp ou Discord).
 *
 * Uso:
 *   <prefix>whatsapp on | off | status
 *   <prefix>discord on | off | status
 */

import { env } from '../../../config/env.js'
import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { ChatPlatform, CommandContext, CommandHandler } from '../../../core/commands.js'
import {
  isPlatformEnabled,
  setPlatformEnabled,
} from '../../../core/platformSettings.js'

export function createPlatformToggleCommand(
  targetPlatform: ChatPlatform
): CommandHandler {
  const platformName = targetPlatform === 'whatsapp' ? 'WhatsApp' : 'Discord'

  return (ctx: CommandContext) => {
    const fb = CONTENT[ctx.lang].feedback

    if (!ctx.isOwner) {
      ctx.reply(formatOperationalTextForPlatform(fb.ownerOnly, ctx.platform))
      return
    }

    const sub = ctx.args[0]?.toLowerCase()

    if (!sub || sub === 'status') {
      const current = isPlatformEnabled(targetPlatform)
      const state = current ? 'on' : 'off'
      const detail = current
        ? ctx.lang === 'br'
          ? 'ativo para todos'
          : ctx.lang === 'es'
            ? 'activo para todos'
            : 'active for everyone'
        : ctx.lang === 'br'
          ? 'apenas donos e autorizados'
          : ctx.lang === 'es'
            ? 'solo propietarios y autorizados'
            : 'owners and authorized only'

      const msg = fb.platformStatus
        .replace('{{platform}}', platformName)
        .replace('{{state}}', state)
        .replace('{{detail}}', detail)

      ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
      return
    }

    if (sub === 'on') {
      if (isPlatformEnabled(targetPlatform)) {
        ctx.reply(
          formatOperationalTextForPlatform(
            fb.platformOnAlready.replace('{{platform}}', platformName),
            ctx.platform
          )
        )
        return
      }

      setPlatformEnabled(targetPlatform, true, ctx.senderId)
      ctx.reply(
        formatOperationalTextForPlatform(
          fb.platformOn.replace('{{platform}}', platformName),
          ctx.platform
        )
      )
      return
    }

    if (sub === 'off') {
      if (!isPlatformEnabled(targetPlatform)) {
        ctx.reply(
          formatOperationalTextForPlatform(
            fb.platformOffAlready.replace('{{platform}}', platformName),
            ctx.platform
          )
        )
        return
      }

      setPlatformEnabled(targetPlatform, false, ctx.senderId)
      ctx.reply(
        formatOperationalTextForPlatform(
          fb.platformOff.replace('{{platform}}', platformName),
          ctx.platform
        )
      )
      return
    }

    ctx.reply(`Usage: ${env.BOT_PREFIX}${ctx.command} on | off | status`)
  }
}
