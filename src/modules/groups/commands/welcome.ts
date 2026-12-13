/**
 * Comando welcome -- src/modules/groups/commands/welcome.ts
 *
 * Ativa ou desativa mensagens automaticas de boas-vindas e adeus no grupo.
 * Apenas admins do bot podem usar.
 *
 * Uso:
 *   <prefix>welcome on  -- ativa mensagens de boas-vindas/adeus
 *   <prefix>welcome off -- desativa
 *
 * A resposta e sempre no idioma configurado do grupo (ctx.lang).
 * O comando funciona no idioma configurado do grupo.
 */

import { env } from '../../../config/env.js'
import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import {
  getChannelSettings,
  setChannelWelcomeEnabled,
} from '../../../core/channelSettings.js'
import type { CommandContext } from '../../../core/commands.js'

export function handleWelcome(ctx: CommandContext): void {
  // Apenas admins do bot (inclui owners)
  if (!ctx.isBotAdmin) {
    ctx.reply(
      formatOperationalTextForPlatform(
        CONTENT[ctx.lang].feedback.welcomeNoPermission,
        ctx.platform
      )
    )
    return
  }

  const sub = ctx.args[0]?.toLowerCase()

  if (sub !== 'on' && sub !== 'off') {
    ctx.reply(`Usage: ${env.BOT_PREFIX}welcome on | off`)
    return
  }

  const enabling = sub === 'on'
  const fb = CONTENT[ctx.lang].feedback

  // Consulta estado atual
  const existing = getChannelSettings(ctx.platform, ctx.conversationId)
  const alreadyEnabled = existing?.welcomeEnabled ?? false

  if (enabling && alreadyEnabled) {
    ctx.reply(
      formatOperationalTextForPlatform(fb.welcomeOnAlready, ctx.platform)
    )
    return
  }
  if (!enabling && !alreadyEnabled) {
    ctx.reply(
      formatOperationalTextForPlatform(fb.welcomeOffAlready, ctx.platform)
    )
    return
  }

  setChannelWelcomeEnabled(
    ctx.platform,
    ctx.conversationId,
    enabling,
    ctx.senderId
  )

  ctx.reply(
    formatOperationalTextForPlatform(
      enabling ? fb.welcomeOn : fb.welcomeOff,
      ctx.platform
    )
  )
}
