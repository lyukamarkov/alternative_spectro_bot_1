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

  const { createBanCommand } = await import('./ban.js')
  const { MockWaClient } = await import('../../../core/mockWaClient.js')
  const { logger } = await import('../../../core/logger.js')

  const mockClient = new MockWaClient({ logger })
  return { createBanCommand, mockClient }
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
    text: '!ban',
    command: 'ban',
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

describe('ban command', () => {
  it('blocks non-admin users from running the ban command', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({ isBotAdmin: false })

    await handler(ctx)
    expect(replies[0]).toContain('Apenas donos e administradores autorizados')
  })

  it('rejects commands outside whatsapp platform', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({ platform: 'discord' })

    await handler(ctx)
    expect(replies[0]).toContain('disponível apenas no WhatsApp')
  })

  it('rejects commands outside group chats', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({
      groupJid: '5511999991111@s.whatsapp.net',
      conversationId: '5511999991111@s.whatsapp.net',
    })

    await handler(ctx)
    expect(replies[0]).toContain('utilizado dentro de grupos')
  })

  it('shows usage when no target is provided', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({ args: [] })

    await handler(ctx)
    expect(replies[0]).toContain('!ban @usuario')
  })

  it('blocks self-ban', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({
      args: ['+5511999991111'],
      senderId: '5511999991111@s.whatsapp.net',
    })

    await handler(ctx)
    expect(replies[0]).toContain('Você não pode banir a si mesmo')
  })

  it('blocks banning bot owners, bot admins, and the bot itself', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    const handler = createBanCommand(mockClient)

    // Owner
    const ownerBan = createMockContext({ args: ['+5511999990000'] })
    await handler(ownerBan.ctx)
    expect(ownerBan.replies[0]).toContain('Não é permitido banir o bot, donos ou administradores')

    // Bot Phone
    const botBan = createMockContext({ args: ['+5511999992222'] })
    await handler(botBan.ctx)
    expect(botBan.replies[0]).toContain('Não é permitido banir o bot, donos ou administradores')
  })

  it('informs when the bot is not admin in the group', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    mockClient.mockRemoveResult = { status: 'bot_not_admin' }
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({ args: ['+5511988887777'] })

    await handler(ctx)
    expect(replies[0]).toContain('O bot precisa ser administrador deste grupo')
  })

  it('informs when target is not found in the group', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    mockClient.mockRemoveResult = { status: 'not_in_group' }
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({ args: ['+5511988887777'] })

    await handler(ctx)
    expect(replies[0]).toContain('Participante não encontrado neste grupo')
  })

  it('informs when target is a group admin', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    mockClient.mockRemoveResult = { status: 'target_is_admin' }
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({ args: ['+5511988887777'] })

    await handler(ctx)
    expect(replies[0]).toContain('Não é possível remover outro administrador do grupo')
  })

  it('successfully bans by phone number and returns formatted success message', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({ args: ['+5511988887777'] })

    await handler(ctx)
    expect(replies[0]).toContain('Participante *+5511988887777* removido do grupo')
  })

  it('successfully bans by mention', async () => {
    const { createBanCommand, mockClient } = await loadModules()
    const handler = createBanCommand(mockClient)
    const { ctx, replies } = createMockContext({
      mentions: ['5511977776666@s.whatsapp.net'],
    })

    await handler(ctx)
    expect(replies[0]).toContain('removido do grupo')
  })
})
