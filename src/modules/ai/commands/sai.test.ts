import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CommandContext } from '../../../core/commands.js'
import type { SpectroAiService } from '../spectroAiService.js'

async function loadSaiModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const { createSaiCommand } = await import('./sai.js')
  const aiSettings = await import('../aiSettings.js')
  const sessionStore = await import('../aiChatSessionStore.js')
  return { createSaiCommand, aiSettings, sessionStore }
}

function createCtx(overrides: Partial<CommandContext> = {}): {
  ctx: CommandContext
  replies: string[]
} {
  const replies: string[] = []
  const ctx: CommandContext = {
    platform: 'whatsapp',
    conversationId: '5511888887777@s.whatsapp.net',
    senderId: '5511888887777@s.whatsapp.net',
    groupJid: '5511888887777@s.whatsapp.net',
    senderJid: '5511888887777@s.whatsapp.net',
    senderName: 'Visitante',
    isDirectMessage: true,
    text: '!sai oi',
    command: 'sai',
    args: ['oi'],
    isOwner: false,
    isBotAdmin: false,
    lang: 'br',
    reply: (msg: string) => replies.push(msg),
    ...overrides,
  }
  return { ctx, replies }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('sai command', () => {
  it('respeita bloqueio de chat e encaminha chatType correto para SpectroAiService', async () => {
    const { createSaiCommand, aiSettings, sessionStore } = await loadSaiModules()
    aiSettings.setAiEnabled(true, 'owner')

    const chat = vi.fn().mockResolvedValue({
      content: 'Salve da Ruz Records!',
      accountName: 'principal',
      cid: 'cid-1',
    })
    const mockService = {
      isConfigured: () => true,
      chat,
    } as unknown as SpectroAiService

    const handler = createSaiCommand(mockService)

    const dmCall = createCtx()
    await handler(dmCall.ctx)
    expect(dmCall.replies[0]).toBe('Salve da Ruz Records!')
    expect(chat).toHaveBeenCalledWith({
      platform: 'whatsapp',
      conversationId: '5511888887777@s.whatsapp.net',
      chatType: 'dm',
      senderName: 'Visitante',
      message: 'oi',
    })

    sessionStore.setAiChatBlocked(
      'whatsapp',
      '5511888887777@s.whatsapp.net',
      true,
      'dm'
    )
    const blockedCall = createCtx()
    await handler(blockedCall.ctx)
    expect(blockedCall.replies[0]).toContain('bloqueada')
    expect(chat).toHaveBeenCalledTimes(1)

    const silentBlockedAuto = createCtx({ autoTriggered: true })
    await handler(silentBlockedAuto.ctx)
    expect(silentBlockedAuto.replies).toHaveLength(0)

    aiSettings.setAiEnabled(false, 'owner')
    const silentDisabledAuto = createCtx({ autoTriggered: true })
    await handler(silentDisabledAuto.ctx)
    expect(silentDisabledAuto.replies).toHaveLength(0)
  })
})
