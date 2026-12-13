import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CommandContext } from '../../../core/commands.js'

async function loadModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_ADMINS', '5511999991111')
  vi.stubEnv('BOT_PHONE', '5511999992222')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const { createGhostsCommand } = await import('./ghosts.js')
  const { setGhostSettings, getGhostSettings } = await import(
    '../services/ghostService.js'
  )
  const { recordMessageActivity } = await import(
    '../services/activityTracker.js'
  )
  const { MockWaClient } = await import('../../../core/mockWaClient.js')
  const { logger } = await import('../../../core/logger.js')

  const mockClient = new MockWaClient({ logger })
  return {
    createGhostsCommand,
    setGhostSettings,
    getGhostSettings,
    recordMessageActivity,
    mockClient,
  }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

function createMockContext(
  overrides: Partial<CommandContext> = {}
): {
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
    text: '!ghosts',
    command: 'ghosts',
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

describe('ghosts command', () => {
  it('blocks non-admin users from running the ghosts command', async () => {
    const { createGhostsCommand, mockClient } = await loadModules()
    const handler = createGhostsCommand(mockClient)
    const { ctx, replies } = createMockContext({ isBotAdmin: false })

    await handler(ctx)
    expect(replies[0]).toContain('Apenas donos e administradores autorizados')
  })

  it('rejects commands outside whatsapp platform', async () => {
    const { createGhostsCommand, mockClient } = await loadModules()
    const handler = createGhostsCommand(mockClient)
    const { ctx, replies } = createMockContext({ platform: 'discord' })

    await handler(ctx)
    expect(replies[0]).toContain('apenas em grupos do WhatsApp')
  })

  it('rejects commands outside group chats', async () => {
    const { createGhostsCommand, mockClient } = await loadModules()
    const handler = createGhostsCommand(mockClient)
    const { ctx, replies } = createMockContext({
      groupJid: '5511999991111@s.whatsapp.net',
      conversationId: '5511999991111@s.whatsapp.net',
    })

    await handler(ctx)
    expect(replies[0]).toContain('utilizado dentro de grupos')
  })

  it('shows usage when no arguments are provided', async () => {
    const { createGhostsCommand, mockClient } = await loadModules()
    const handler = createGhostsCommand(mockClient)
    const { ctx, replies } = createMockContext({ args: [] })

    await handler(ctx)
    expect(replies[0]).toContain('!ghosts on <1d|7d|30d>')
  })

  it('validates time options strictly (only 1d, 7d, 30d allowed)', async () => {
    const { createGhostsCommand, mockClient } = await loadModules()
    const handler = createGhostsCommand(mockClient)

    // Missing option
    const { ctx: ctx1, replies: r1 } = createMockContext({ args: ['on'] })
    await handler(ctx1)
    expect(r1[0]).toContain('Prazo inválido')

    // Invalid option
    const { ctx: ctx2, replies: r2 } = createMockContext({
      args: ['on', '15d'],
    })
    await handler(ctx2)
    expect(r2[0]).toContain('Prazo inválido')

    // Valid 7d
    const { ctx: ctx3, replies: r3 } = createMockContext({
      args: ['on', '7d'],
    })
    await handler(ctx3)
    expect(r3[0]).toContain('Limpeza de membros inativos *ativada*')
    expect(r3[0]).toContain('7 dias')

    // Valid 30d
    const { ctx: ctx4, replies: r4 } = createMockContext({
      args: ['on', '30d'],
    })
    await handler(ctx4)
    expect(r4[0]).toContain('30 dias')
  })

  it('deactivates ghost cleaning with off', async () => {
    const { createGhostsCommand, getGhostSettings, mockClient } =
      await loadModules()
    const handler = createGhostsCommand(mockClient)
    const { ctx, replies } = createMockContext({ args: ['off'] })

    await handler(ctx)
    expect(replies[0]).toContain('Limpeza de membros inativos *desativada*')

    const settings = await getGhostSettings(ctx.groupJid)
    expect(settings?.enabled).toBe(false)
  })

  it('shows status with member breakdown', async () => {
    const { createGhostsCommand, setGhostSettings, mockClient } =
      await loadModules()
    const handler = createGhostsCommand(mockClient)
    const { ctx, replies } = createMockContext({ args: ['status'] })

    await setGhostSettings(ctx.groupJid, {
      enabled: true,
      days: 7,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    await handler(ctx)
    expect(replies[0]).toContain('*Limpeza de Membros Fantasmas - Status*')
    expect(replies[0]).toContain('Status: ON')
    expect(replies[0]).toContain('7d (7 dias)')
  })

  it('performs scan and clean correctly', async () => {
    const {
      createGhostsCommand,
      setGhostSettings,
      recordMessageActivity,
      mockClient,
    } = await loadModules()
    const handler = createGhostsCommand(mockClient)

    const groupJid = '120363000000000099@g.us'
    mockClient.mockParticipants = [
      { id: '5511999992222@s.whatsapp.net', admin: 'admin' }, // bot
      { id: '5511777770009@s.whatsapp.net', admin: null }, // ghost
    ]

    await setGhostSettings(groupJid, {
      enabled: true,
      days: 1,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    // Inactive for 5 days
    const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
    await recordMessageActivity(
      groupJid,
      '5511777770009@s.whatsapp.net',
      fiveDaysAgo
    )

    // Scan
    const { ctx: ctxScan, replies: rScan } = createMockContext({
      groupJid,
      args: ['scan'],
    })
    await handler(ctxScan)
    expect(rScan[0]).toContain('Varredura de Fantasmas Concluída')
    expect(rScan[0]).toContain('1')

    // Clean
    const { ctx: ctxClean, replies: rClean } = createMockContext({
      groupJid,
      args: ['clean'],
    })
    await handler(ctxClean)
    expect(rClean[0]).toContain('Limpeza de Fantasmas Concluída')
    expect(rClean[0]).toContain('Removidos *1*')
  })
})
