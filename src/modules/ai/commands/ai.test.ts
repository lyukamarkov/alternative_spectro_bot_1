import { existsSync, unlinkSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CommandContext } from '../../../core/commands.js'
import type { SpectroAiService } from '../spectroAiService.js'

const TEST_SESSION_FILE = path.join(
  os.tmpdir(),
  `spectro-test-ai-cmd-session-${process.pid}.json`
)

function cleanupSessionFile(): void {
  if (existsSync(TEST_SESSION_FILE)) {
    try {
      unlinkSync(TEST_SESSION_FILE)
    } catch {
      // ignore
    }
  }
}

async function loadAiCommandModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')
  vi.stubEnv('GEMINI_WEB_COOKIE_PSID', '')
  vi.stubEnv('GEMINI_WEB_COOKIE_PSIDTS', '')
  vi.stubEnv('GEMINI_SESSION_FILE', TEST_SESSION_FILE)

  const { createAiCommand } = await import('./ai.js')
  const sessionStore = await import('../aiChatSessionStore.js')
  return { createAiCommand, sessionStore }
}

function createCtx(overrides: Partial<CommandContext> = {}): {
  ctx: CommandContext
  replies: string[]
} {
  const replies: string[] = []
  const ctx: CommandContext = {
    platform: 'whatsapp',
    conversationId: '120363000000000000@g.us',
    senderId: '5511999990000@s.whatsapp.net',
    groupJid: '120363000000000000@g.us',
    senderJid: '5511999990000@s.whatsapp.net',
    isDirectMessage: false,
    text: '!ai',
    command: 'ai',
    args: [],
    isOwner: true,
    isBotAdmin: true,
    lang: 'br',
    reply: (msg: string) => replies.push(msg),
    ...overrides,
  }
  return { ctx, replies }
}

describe('ai command', () => {
  beforeEach(() => {
    cleanupSessionFile()
  })

  afterEach(() => {
    cleanupSessionFile()
    vi.unstubAllEnvs()
  })

  it('impede salvar cookie em grupos de WhatsApp e aceita no PV', async () => {
    const { createAiCommand } = await loadAiCommandModules()
    const mockService = {
      isConfigured: () => true,
      getActiveAccountName: () => 'conta-bot',
      switchAccount: vi.fn(),
      resetClient: vi.fn(),
      init: vi.fn().mockResolvedValue(true),
      resetChat: vi.fn().mockResolvedValue(1),
    } as unknown as SpectroAiService

    const handler = createAiCommand(mockService)

    const groupAttempt = createCtx({
      args: ['cookie', 'conta-bot', 'psid-secreto'],
      isDirectMessage: false,
      isOwner: true,
    })
    await handler(groupAttempt.ctx)
    expect(groupAttempt.replies[0]).toContain('não envie cookies')

    const dmAttempt = createCtx({
      conversationId: '5511999990000@s.whatsapp.net',
      groupJid: '5511999990000@s.whatsapp.net',
      args: ['cookie', 'conta-bot', 'psid-secreto'],
      isDirectMessage: true,
      isOwner: true,
    })
    await handler(dmAttempt.ctx)
    expect(dmAttempt.replies[0]).toContain('conta-bot')
    expect(dmAttempt.replies[0]).toContain('salva, validada')
  })

  it('permite admins bloquearem, listarem e resetarem sessoes de chat', async () => {
    const { createAiCommand, sessionStore } = await loadAiCommandModules()
    const resetChat = vi.fn().mockResolvedValue(1)
    const mockService = {
      isConfigured: () => true,
      getActiveAccountName: () => 'principal',
      switchAccount: vi.fn(),
      resetClient: vi.fn(),
      init: vi.fn().mockResolvedValue(true),
      resetChat,
    } as unknown as SpectroAiService

    const handler = createAiCommand(mockService)

    const blockCall = createCtx({
      args: ['block', '5511888887777'],
      isOwner: false,
      isBotAdmin: true,
    })
    await handler(blockCall.ctx)
    expect(
      sessionStore.isAiChatBlocked('whatsapp', '5511888887777@s.whatsapp.net')
    ).toBe(true)

    const resetCall = createCtx({
      args: ['reset', '5511888887777'],
      isOwner: false,
      isBotAdmin: true,
    })
    await handler(resetCall.ctx)
    expect(resetChat).toHaveBeenCalledWith(
      'whatsapp',
      '5511888887777@s.whatsapp.net'
    )

    const unblockCall = createCtx({
      args: ['unblock', '5511888887777'],
      isOwner: false,
      isBotAdmin: true,
    })
    await handler(unblockCall.ctx)
    expect(
      sessionStore.isAiChatBlocked('whatsapp', '5511888887777@s.whatsapp.net')
    ).toBe(false)
  })
})
