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

  const { handleMenu } = await import('./menu.js')
  return { handleMenu }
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
    senderId: '5511999992222@s.whatsapp.net',
    groupJid: '120363000000000000@g.us',
    senderJid: '5511999992222@s.whatsapp.net',
    text: '!menu',
    command: 'menu',
    args: [],
    lang: 'br',
    isOwner: false,
    isBotAdmin: false,
    reply: (msg: string) => {
      replies.push(msg)
    },
    ...overrides,
  }
  return { ctx, replies }
}

describe('menu command', () => {
  it('renders standard menu without hints for regular members', async () => {
    const { handleMenu } = await loadModules()
    const { ctx, replies } = createMockContext()

    handleMenu(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('Spectro Bot - Comandos')
    expect(replies[0]).not.toContain('!admin')
    expect(replies[0]).not.toContain('!owner')
  })

  it('renders menu with admin hint for bot admins', async () => {
    const { handleMenu } = await loadModules()
    const { ctx, replies } = createMockContext({ isBotAdmin: true, isOwner: false })

    handleMenu(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('Spectro Bot - Comandos')
    expect(replies[0]).toContain('Admin detectado')
    expect(replies[0]).toContain('!admin')
    expect(replies[0]).not.toContain('Dono detectado')
  })

  it('renders menu with owner hint for owners', async () => {
    const { handleMenu } = await loadModules()
    const { ctx, replies } = createMockContext({ isOwner: true, isBotAdmin: true })

    handleMenu(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('Spectro Bot - Comandos')
    expect(replies[0]).toContain('Dono detectado')
    expect(replies[0]).toContain('!owner')
  })
})
