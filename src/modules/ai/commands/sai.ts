/**
 * Comando !sai -- src/modules/ai/commands/sai.ts
 *
 * Conversa com a Spectro AI (via Gemini Web em sessoes isoladas por chat).
 * Qualquer membro ou chat autorizado (ou qualquer chat quando !opensai ativo)
 * pode conversar quando a IA esta ligada e uma conta esta configurada.
 */

import { env } from '../../../config/env.js'
import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import { isAiChatBlocked, type AiChatType } from '../aiChatSessionStore.js'
import { isAiEnabled } from '../aiSettings.js'
import type { SpectroAiService } from '../spectroAiService.js'

class AiRateLimiter {
  private readonly counts = new Map<
    string,
    { count: number; windowStart: number }
  >()
  private readonly maxPerMin: number

  constructor(maxPerMin: number) {
    this.maxPerMin = maxPerMin
  }

  isBlocked(key: string): boolean {
    const now = Date.now()
    const entry = this.counts.get(key)
    if (!entry || now - entry.windowStart > 60_000) {
      this.counts.set(key, { count: 1, windowStart: now })
      return false
    }
    if (entry.count >= this.maxPerMin) return true
    entry.count++
    return false
  }
}

const aiRateLimiter = new AiRateLimiter(env.OLLAMA_PRO_RATE_LIMIT_PER_MIN)

export function createSaiCommand(
  service: SpectroAiService
): (ctx: CommandContext) => Promise<void> {
  return (ctx) => handleSai(ctx, service)
}

async function handleSai(
  ctx: CommandContext,
  service: SpectroAiService
): Promise<void> {
  const fb = CONTENT[ctx.lang].feedback
  const userMessage = ctx.args.join(' ').trim()

  if (!userMessage) {
    if (ctx.autoTriggered) return
    const enabled = isAiEnabled() && service.isConfigured()
    ctx.reply(
      formatOperationalTextForPlatform(
        (enabled ? fb.aiSaiActive : fb.aiSaiInactive).replace(
          '{{prefix}}',
          env.BOT_PREFIX
        ),
        ctx.platform
      )
    )
    return
  }

  if (!service.isConfigured()) {
    if (ctx.autoTriggered) return
    ctx.reply(
      formatOperationalTextForPlatform(fb.aiSaiUnavailable, ctx.platform)
    )
    return
  }

  if (!isAiEnabled()) {
    if (ctx.autoTriggered) return
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.aiSaiInactive.replace('{{prefix}}', env.BOT_PREFIX),
        ctx.platform
      )
    )
    return
  }

  if (isAiChatBlocked(ctx.platform, ctx.conversationId)) {
    if (ctx.autoTriggered) return
    ctx.reply(formatOperationalTextForPlatform(fb.aiChatBlocked, ctx.platform))
    return
  }

  const rateLimitKey = `${ctx.platform}:${ctx.senderId}`
  if (aiRateLimiter.isBlocked(rateLimitKey)) {
    ctx.reply(formatOperationalTextForPlatform(fb.aiRateLimited, ctx.platform))
    return
  }

  const chatType: AiChatType =
    ctx.platform === 'discord'
      ? 'channel'
      : ctx.isDirectMessage
        ? 'dm'
        : 'group'

  try {
    const result = await service.chat({
      platform: ctx.platform,
      conversationId: ctx.conversationId,
      chatType,
      senderName: ctx.senderName,
      message: userMessage,
    })

    if (!result) {
      ctx.reply(formatOperationalTextForPlatform(fb.aiError, ctx.platform))
      return
    }

    ctx.reply(formatOperationalTextForPlatform(result.content, ctx.platform))
  } catch {
    ctx.reply(formatOperationalTextForPlatform(fb.aiError, ctx.platform))
  }
}
