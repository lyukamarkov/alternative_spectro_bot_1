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

  const { handleOwnerMenu } = await import('./ownerMenu.js')
  return { handleOwnerMenu }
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
    senderId: '5511999990000@s.whatsapp.net',
    groupJid: '120363000000000000@g.us',
    senderJid: '5511999990000@s.whatsapp.net',
    text: '!owner',
    command: 'owner',
    args: [],
    lang: 'br',
    isOwner: true,
    isBotAdmin: true,
    reply: (msg: string) => {
      replies.push(msg)
    },
    ...overrides,
  }
  return { ctx, replies }
}

describe('ownerMenu command', () => {
  it('blocks regular users and bot admins who are not owners', async () => {
    const { handleOwnerMenu } = await loadModules()

    const regular = createMockContext({ isOwner: false, isBotAdmin: false })
    handleOwnerMenu(regular.ctx)
    expect(regular.replies[0]).toContain('Apenas donos do bot podem usar este comando.')

    const admin = createMockContext({ isOwner: false, isBotAdmin: true })
    handleOwnerMenu(admin.ctx)
    expect(admin.replies[0]).toContain('Apenas donos do bot podem usar este comando.')
  })

  it('renders owner menu for bot owners', async () => {
    const { handleOwnerMenu } = await loadModules()
    const { ctx, replies } = createMockContext({ isOwner: true })

    handleOwnerMenu(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('Spectro Bot - Menu de Dono')
    expect(replies[0]).toContain('!whatsapp on/off/status')
    expect(replies[0]).toContain('!discord on/off/status')
  })

  it('respects Spanish and English language settings', async () => {
    const { handleOwnerMenu } = await loadModules()

    const es = createMockContext({ lang: 'es', isOwner: true })
    handleOwnerMenu(es.ctx)
    expect(es.replies[0]).toContain('Spectro Bot - Menú de Propietario')

    const us = createMockContext({ lang: 'us', isOwner: true })
    handleOwnerMenu(us.ctx)
    expect(us.replies[0]).toContain('Spectro Bot - Owner Menu')
  })
})
