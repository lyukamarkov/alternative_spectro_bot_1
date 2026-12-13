/**
 * Comando !ai -- src/modules/ai/commands/ai.ts
 *
 * Gerencia a Spectro AI, suas contas Gemini Web conectadas e a administracao
 * das sessoes isoladas por chat.
 */

import { env } from '../../../config/env.js'
import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { ChatPlatform, CommandContext } from '../../../core/commands.js'
import {
  deleteGeminiAccount,
  listGeminiAccounts,
  saveGeminiAccount,
} from '../../gemini/geminiSessionStore.js'
import {
  listAiChatSessions,
  setAiChatBlocked,
} from '../aiChatSessionStore.js'
import {
  isAiEnabled,
  isAutoSaiEnabled,
  isOpenSaiEnabled,
  setAiEnabled,
} from '../aiSettings.js'
import type { SpectroAiService } from '../spectroAiService.js'
import { handleAutoSaiAction } from './openSai.js'

export function createAiCommand(
  service: SpectroAiService
): (ctx: CommandContext) => Promise<void> {
  return (ctx) => handleAi(ctx, service)
}

function resolveTargetChat(
  rawArg: string | undefined,
  ctx: CommandContext
): { platform: ChatPlatform; conversationId: string } {
  const trimmed = rawArg?.trim()
  if (!trimmed) {
    return {
      platform: ctx.platform,
      conversationId: ctx.conversationId,
    }
  }

  if (trimmed.startsWith('whatsapp:')) {
    return {
      platform: 'whatsapp',
      conversationId: trimmed.slice('whatsapp:'.length),
    }
  }

  if (trimmed.startsWith('discord:')) {
    return {
      platform: 'discord',
      conversationId: trimmed.slice('discord:'.length),
    }
  }

  if (trimmed.includes('@') || /^\d{15,22}$/.test(trimmed)) {
    return {
      platform: ctx.platform,
      conversationId: trimmed,
    }
  }

  if (ctx.platform === 'whatsapp') {
    const digits = trimmed.replace(/\D/g, '')
    if (digits.length >= 8) {
      return {
        platform: 'whatsapp',
        conversationId: `${digits}@s.whatsapp.net`,
      }
    }
  }

  return {
    platform: ctx.platform,
    conversationId: trimmed,
  }
}

function formatStatusReply(
  ctx: CommandContext,
  service: SpectroAiService
): string {
  const fb = CONTENT[ctx.lang].feedback
  const configured = service.isConfigured()
  const enabled = isAiEnabled()
  const openMode = isOpenSaiEnabled()
  const autoMode = isAutoSaiEnabled()
  const sessions = listAiChatSessions(100)

  const state = enabled && configured ? 'on' : 'off'
  const account = configured ? service.getActiveAccountName() : 'none'

  return (
    fb.aiStatus
      .replace('{{state}}', state)
      .replace('{{api}}', configured ? `ok (${account})` : 'missing') +
    `\nModo aberto (!opensai): ${openMode ? 'on' : 'off'}` +
    `\nModo automatico (!autossai): ${autoMode ? 'on' : 'off'}` +
    `\nChats ativos: ${sessions.length} (TTL: ${env.AI_SESSION_TTL_DAYS}d)`
  )
}

function handleAccountsList(ctx: CommandContext): void {
  const fb = CONTENT[ctx.lang].feedback
  const { activeAccount, accounts } = listGeminiAccounts()

  if (accounts.length === 0) {
    const hasEnv = Boolean(env.GEMINI_WEB_COOKIE_PSID?.trim())
    const msg = hasEnv
      ? fb.aiAccountsEnvOnly
      : fb.aiAccountsEmpty.replace('{{prefix}}', env.BOT_PREFIX)
    ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
    return
  }

  const lines = accounts.map((acc) => {
    const marker = acc.name === activeAccount ? ' [ATIVA]' : ''
    const gemMark = acc.gemId ? ' (Gem OK)' : ''
    return `- *${acc.name}*${marker}${gemMark}`
  })

  ctx.reply(
    formatOperationalTextForPlatform(
      `*Contas Gemini Web*\n${lines.join('\n')}\n\nTrocar conta: *${env.BOT_PREFIX}ai use <nome>*`,
      ctx.platform
    )
  )
}

function handleSessionsList(ctx: CommandContext): void {
  const fb = CONTENT[ctx.lang].feedback
  const sessions = listAiChatSessions(20)

  if (sessions.length === 0) {
    ctx.reply(formatOperationalTextForPlatform(fb.aiSessionsEmpty, ctx.platform))
    return
  }

  const lines = sessions.map((session, idx) => {
    const typeLabel =
      session.chatType === 'dm'
        ? 'PV'
        : session.chatType === 'group'
          ? 'Grupo'
          : 'Canal'
    const statusLabel = session.blocked ? ' | BLOQUEADO' : ''
    const last = session.lastMessageAt.toISOString().slice(0, 16).replace('T', ' ')
    return `${idx + 1}. [${session.platform}/${typeLabel}] ${session.conversationId}\n   conta: ${session.accountName} | msgs: ${session.messagesCount} | ult: ${last}${statusLabel}`
  })

  ctx.reply(
    formatOperationalTextForPlatform(
      `*Spectro AI - Chats (${sessions.length})*\n\n${lines.join('\n')}`,
      ctx.platform
    )
  )
}

async function handleAi(
  ctx: CommandContext,
  service: SpectroAiService
): Promise<void> {
  const fb = CONTENT[ctx.lang].feedback
  const sub = ctx.args[0]?.toLowerCase() ?? 'status'

  const isAdminOnlySub =
    sub === 'sessions' ||
    sub === 'sessoes' ||
    sub === 'chats' ||
    sub === 'reset' ||
    sub === 'clear' ||
    sub === 'limpar' ||
    sub === 'block' ||
    sub === 'bloquear' ||
    sub === 'unblock' ||
    sub === 'desbloquear'

  if (isAdminOnlySub) {
    if (!ctx.isBotAdmin) {
      ctx.reply(formatOperationalTextForPlatform(fb.adminOnly, ctx.platform))
      return
    }
  } else if (!ctx.isOwner) {
    ctx.reply(formatOperationalTextForPlatform(fb.ownerOnly, ctx.platform))
    return
  }

  if (sub === 'status') {
    ctx.reply(
      formatOperationalTextForPlatform(
        formatStatusReply(ctx, service),
        ctx.platform
      )
    )
    return
  }

  if (sub === 'on') {
    if (!service.isConfigured()) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.aiNoApiKey, ctx.platform)
      )
      return
    }
    if (isAiEnabled()) {
      ctx.reply(formatOperationalTextForPlatform(fb.aiOnAlready, ctx.platform))
      return
    }
    setAiEnabled(true, ctx.senderId)
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.aiOn.replace('{{prefix}}', env.BOT_PREFIX),
        ctx.platform
      )
    )
    return
  }

  if (sub === 'off') {
    if (!isAiEnabled()) {
      ctx.reply(formatOperationalTextForPlatform(fb.aiOffAlready, ctx.platform))
      return
    }
    setAiEnabled(false, ctx.senderId)
    ctx.reply(formatOperationalTextForPlatform(fb.aiOff, ctx.platform))
    return
  }

  if (sub === 'auto' || sub === 'autossai' || sub === 'autosai') {
    handleAutoSaiAction(ctx, service, ctx.args.slice(1))
    return
  }

  if (sub === 'accounts' || sub === 'contas') {
    handleAccountsList(ctx)
    return
  }

  if (sub === 'use' || sub === 'usar' || sub === 'account' || sub === 'conta') {
    const targetName = ctx.args[1]?.trim()
    if (!targetName) {
      ctx.reply(`Usage: ${env.BOT_PREFIX}ai use <nome>`)
      return
    }
    const switched = service.switchAccount(targetName)
    if (!switched) {
      ctx.reply(
        formatOperationalTextForPlatform(
          fb.aiAccountNotFound.replace('{{name}}', targetName),
          ctx.platform
        )
      )
      return
    }
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.aiAccountSwitched.replace(
          '{{name}}',
          service.getActiveAccountName()
        ),
        ctx.platform
      )
    )
    return
  }

  if (sub === 'delaccount' || sub === 'delconta' || sub === 'rmaccount') {
    const targetName = ctx.args[1]?.trim()
    if (!targetName) {
      ctx.reply(`Usage: ${env.BOT_PREFIX}ai delaccount <nome>`)
      return
    }
    const deleted = deleteGeminiAccount(targetName)
    if (!deleted) {
      ctx.reply(
        formatOperationalTextForPlatform(
          fb.aiAccountNotFound.replace('{{name}}', targetName),
          ctx.platform
        )
      )
      return
    }
    service.resetClient()
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.aiAccountDeleted.replace('{{name}}', targetName),
        ctx.platform
      )
    )
    return
  }

  if (sub === 'cookie' || sub === 'auth') {
    if (ctx.platform === 'whatsapp' && !ctx.isDirectMessage) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.aiCookieGroupBlocked, ctx.platform)
      )
      return
    }

    const accountName = ctx.args[1]?.trim()
    const psid = ctx.args[2]?.trim()
    const psidts = ctx.args[3]?.trim()
    if (!accountName || !psid) {
      ctx.reply(
        `Usage: ${env.BOT_PREFIX}ai cookie <nome> <__Secure-1PSID> [__Secure-1PSIDTS]`
      )
      return
    }

    const saved = saveGeminiAccount(
      accountName,
      { secure1PSID: psid, secure1PSIDTS: psidts },
      true
    )
    service.resetClient()
    const ready = await service.init()

    ctx.reply(
      formatOperationalTextForPlatform(
        (ready ? fb.aiAccountSaved : fb.aiAccountSavedInvalid).replace(
          '{{name}}',
          saved.name
        ),
        ctx.platform
      )
    )
    return
  }

  if (sub === 'sessions' || sub === 'sessoes' || sub === 'chats') {
    handleSessionsList(ctx)
    return
  }

  if (sub === 'reset' || sub === 'clear' || sub === 'limpar') {
    const target = resolveTargetChat(ctx.args[1], ctx)
    await service.resetChat(target.platform, target.conversationId)
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.aiSessionReset.replace('{{target}}', target.conversationId),
        ctx.platform
      )
    )
    return
  }

  if (sub === 'block' || sub === 'bloquear') {
    const rawTarget = ctx.args[1]?.trim()
    if (!rawTarget) {
      ctx.reply(`Usage: ${env.BOT_PREFIX}ai block <conversationId|telefone>`)
      return
    }
    const target = resolveTargetChat(rawTarget, ctx)
    setAiChatBlocked(target.platform, target.conversationId, true)
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.aiSessionBlocked.replace('{{target}}', target.conversationId),
        ctx.platform
      )
    )
    return
  }

  if (sub === 'unblock' || sub === 'desbloquear') {
    const rawTarget = ctx.args[1]?.trim()
    if (!rawTarget) {
      ctx.reply(`Usage: ${env.BOT_PREFIX}ai unblock <conversationId|telefone>`)
      return
    }
    const target = resolveTargetChat(rawTarget, ctx)
    setAiChatBlocked(target.platform, target.conversationId, false)
    ctx.reply(
      formatOperationalTextForPlatform(
        fb.aiSessionUnblocked.replace('{{target}}', target.conversationId),
        ctx.platform
      )
    )
    return
  }

  ctx.reply(
    `Usage: ${env.BOT_PREFIX}ai on | off | auto on/off | status | accounts | use <nome> | sessions | reset [id] | block <id> | unblock <id>`
  )
}
