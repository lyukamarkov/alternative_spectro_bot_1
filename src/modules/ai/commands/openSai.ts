/**
 * Comandos !opensai, !closesai e !autossai -- src/modules/ai/commands/openSai.ts
 *
 * Exclusivos de donos. Controlam:
 *   - !opensai / !closesai: se `!sai` aceita mensagens em qualquer chat
 *     (incluindo PV/DM e grupos nao ativados com !group on)
 *   - !autossai on / off / status: se mensagens sem prefixo `!` disparam
 *     a Spectro AI automaticamente (no PV ou ao mencionar/responder o bot)
 */

import { env } from '../../../config/env.js'
import { CONTENT, type Lang } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext, CommandHandler } from '../../../core/commands.js'
import {
  isAiEnabled,
  isAutoSaiEnabled,
  isOpenSaiEnabled,
  setAiEnabled,
  setAutoSaiEnabled,
  setOpenSaiEnabled,
} from '../aiSettings.js'
import type { SpectroAiService } from '../spectroAiService.js'

const OPEN_HINTS: Record<Lang, string> = {
  us: ` (note: run *${env.BOT_PREFIX}opensai* to also allow DMs and non-authorized groups)`,
  es: ` (nota: ejecuta *${env.BOT_PREFIX}opensai* para permitir también privados y grupos no autorizados)`,
  br: ` (obs.: use *${env.BOT_PREFIX}opensai* para liberar também PVs e grupos não autorizados)`,
}

export function createOpenSaiCommand(
  service: SpectroAiService
): CommandHandler {
  return (ctx: CommandContext) => {
    const fb = CONTENT[ctx.lang].feedback

    if (!ctx.isOwner) {
      ctx.reply(formatOperationalTextForPlatform(fb.ownerOnly, ctx.platform))
      return
    }

    if (ctx.args[0]?.toLowerCase() === 'auto') {
      const subArgs = ctx.args.slice(1)
      if (
        (subArgs[0]?.toLowerCase() === 'on' ||
          subArgs[0]?.toLowerCase() === 'ativar' ||
          subArgs[0]?.toLowerCase() === 'ligar') &&
        !isOpenSaiEnabled()
      ) {
        setOpenSaiEnabled(true, ctx.senderId)
      }
      handleAutoSaiAction(ctx, service, subArgs)
      return
    }

    if (isOpenSaiEnabled()) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.openSaiAlready, ctx.platform)
      )
      return
    }

    setOpenSaiEnabled(true, ctx.senderId)

    if (!service.isConfigured()) {
      ctx.reply(
        formatOperationalTextForPlatform(
          fb.openSaiOnNoAccount.replace('{{prefix}}', env.BOT_PREFIX),
          ctx.platform
        )
      )
      return
    }

    if (!isAiEnabled()) {
      setAiEnabled(true, ctx.senderId)
    }

    ctx.reply(
      formatOperationalTextForPlatform(
        fb.openSaiOn
          .replace('{{prefix}}', env.BOT_PREFIX)
          .replace('{{account}}', service.getActiveAccountName()),
        ctx.platform
      )
    )
  }
}

export function createCloseSaiCommand(): CommandHandler {
  return (ctx: CommandContext) => {
    const fb = CONTENT[ctx.lang].feedback

    if (!ctx.isOwner) {
      ctx.reply(formatOperationalTextForPlatform(fb.ownerOnly, ctx.platform))
      return
    }

    if (!isOpenSaiEnabled()) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.closeSaiAlready, ctx.platform)
      )
      return
    }

    setOpenSaiEnabled(false, ctx.senderId)
    ctx.reply(formatOperationalTextForPlatform(fb.closeSaiOff, ctx.platform))
  }
}

export function createAutoSaiCommand(
  service: SpectroAiService
): CommandHandler {
  return (ctx: CommandContext) => handleAutoSaiAction(ctx, service, ctx.args)
}

export function handleAutoSaiAction(
  ctx: CommandContext,
  service: SpectroAiService,
  args: string[]
): void {
  const fb = CONTENT[ctx.lang].feedback

  if (!ctx.isOwner) {
    ctx.reply(formatOperationalTextForPlatform(fb.ownerOnly, ctx.platform))
    return
  }

  const action = args[0]?.toLowerCase() ?? 'status'

  if (action === 'on' || action === 'ativar' || action === 'ligar') {
    if (isAutoSaiEnabled()) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.autoSaiAlready, ctx.platform)
      )
      return
    }

    setAutoSaiEnabled(true, ctx.senderId)
    if (service.isConfigured() && !isAiEnabled()) {
      setAiEnabled(true, ctx.senderId)
    }

    const openHint = isOpenSaiEnabled() ? '' : OPEN_HINTS[ctx.lang]
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.autoSaiOn
          .replace(/\{\{prefix\}\}/g, env.BOT_PREFIX)
          .replace('{{openHint}}', openHint),
        ctx.platform
      )
    )
    return
  }

  if (action === 'off' || action === 'desativar' || action === 'desligar') {
    if (!isAutoSaiEnabled()) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.autoSaiOffAlready, ctx.platform)
      )
      return
    }

    setAutoSaiEnabled(false, ctx.senderId)
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.autoSaiOff.replace(/\{\{prefix\}\}/g, env.BOT_PREFIX),
        ctx.platform
      )
    )
    return
  }

  if (action === 'status') {
    const state = isAutoSaiEnabled() ? 'on' : 'off'
    const openState = isOpenSaiEnabled() ? 'on' : 'off'
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.autoSaiStatus
          .replace(/\{\{prefix\}\}/g, env.BOT_PREFIX)
          .replace('{{state}}', state)
          .replace('{{openState}}', openState),
        ctx.platform
      )
    )
    return
  }

  ctx.reply(
    formatOperationalTextForPlatform(
      fb.autoSaiUsage.replace(/\{\{prefix\}\}/g, env.BOT_PREFIX),
      ctx.platform
    )
  )
}
