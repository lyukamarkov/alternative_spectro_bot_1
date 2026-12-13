import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CommandContext } from '../../../core/commands.js'

async function loadModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_ADMINS', '5511999991111')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const { handleGroup } = await import('./group.js')
  const { getChannelSettings } = await import('../../../core/channelSettings.js')
  return { handleGroup, getChannelSettings }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

function createMockContext(overrides: Partial<CommandContext> = {}): {
  ctx: CommandContext
  replies: string[]
} {
  const replies: string[] = []
  const ctx: CommandContext = {
    platform: 'whatsapp',
    conversationId: '120363000000000000@g.us',
    senderId: '5511999991111@s.whatsapp.net',
    groupJid: '120363000000000000@g.us',
    senderJid: '5511999991111@s.whatsapp.net',
    text: '!group on',
    command: 'group',
    args: ['on'],
    lang: 'br',
    isOwner: false,
    isBotAdmin: true,
    reply: (msg: string) => {
      replies.push(msg)
    },
    ...overrides,
  }
  return { ctx, replies }
}

describe('group command', () => {
  it('blocks non-admin users from enabling or disabling group', async () => {
    const { handleGroup } = await loadModules()
    const { ctx, replies } = createMockContext({ isBotAdmin: false, isOwner: false })

    handleGroup(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('Apenas donos e administradores autorizados')
  })

  it('allows bot admins to toggle local group on and off', async () => {
    const { handleGroup, getChannelSettings } = await loadModules()

    // Turn group on
    const onCtx = createMockContext({ isBotAdmin: true, isOwner: false, args: ['on'] })
    handleGroup(onCtx.ctx)
    expect(onCtx.replies[0]).toContain('Bot ativado neste grupo')
    expect(getChannelSettings('whatsapp', '120363000000000000@g.us')?.enabled).toBe(true)

    // Turn group off
    const offCtx = createMockContext({ isBotAdmin: true, isOwner: false, args: ['off'] })
    handleGroup(offCtx.ctx)
    expect(offCtx.replies[0]).toContain('Bot desativado neste grupo')
    expect(getChannelSettings('whatsapp', '120363000000000000@g.us')?.enabled).toBe(false)
  })
})
