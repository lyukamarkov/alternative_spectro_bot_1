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

  const { handleAdminMenu } = await import('./adminMenu.js')
  return { handleAdminMenu }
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
    text: '!admin',
    command: 'admin',
    args: [],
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

describe('adminMenu command', () => {
  it('blocks regular non-admin users', async () => {
    const { handleAdminMenu } = await loadModules()
    const { ctx, replies } = createMockContext({ isOwner: false, isBotAdmin: false })

    handleAdminMenu(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('Apenas donos e administradores autorizados')
  })

  it('shows admin menu without owner hint for bot admins', async () => {
    const { handleAdminMenu } = await loadModules()
    const { ctx, replies } = createMockContext({ isOwner: false, isBotAdmin: true })

    handleAdminMenu(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('Spectro Bot - Menu de Administração')
    expect(replies[0]).toContain('!group on/off')
    expect(replies[0]).not.toContain('!owner')
  })

  it('appends owner hint when executed by an owner', async () => {
    const { handleAdminMenu } = await loadModules()
    const { ctx, replies } = createMockContext({ isOwner: true, isBotAdmin: true })

    handleAdminMenu(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('Spectro Bot - Menu de Administração')
    expect(replies[0]).toContain('!owner')
  })

  it('respects Spanish and English language settings', async () => {
    const { handleAdminMenu } = await loadModules()

    const es = createMockContext({ lang: 'es', isBotAdmin: true, isOwner: false })
    handleAdminMenu(es.ctx)
    expect(es.replies[0]).toContain('Spectro Bot - Menú de Administración')

    const us = createMockContext({ lang: 'us', isBotAdmin: true, isOwner: false })
    handleAdminMenu(us.ctx)
    expect(us.replies[0]).toContain('Spectro Bot - Admin Menu')
  })
})
