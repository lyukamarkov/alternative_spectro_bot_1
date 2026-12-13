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

  const { createPlatformToggleCommand } = await import(
    './platformToggle.js'
  )
  const { isPlatformEnabled, setPlatformEnabled } = await import(
    '../../../core/platformSettings.js'
  )

  return { createPlatformToggleCommand, isPlatformEnabled, setPlatformEnabled }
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
    text: '!whatsapp',
    command: 'whatsapp',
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

describe('platformToggle command', () => {
  it('blocks non-owner users from using the command (even bot admins)', async () => {
    const { createPlatformToggleCommand } = await loadModules()
    const handler = createPlatformToggleCommand('whatsapp')
    const { ctx, replies } = createMockContext({ isOwner: false, isBotAdmin: true })

    handler(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('Apenas donos do bot podem usar este comando.')
  })

  it('shows current status when no arguments are passed', async () => {
    const { createPlatformToggleCommand } = await loadModules()
    const handler = createPlatformToggleCommand('whatsapp')
    const { ctx, replies } = createMockContext({ args: [] })

    handler(ctx)
    expect(replies).toHaveLength(1)
    expect(replies[0]).toContain('WhatsApp - Status')
    expect(replies[0]).toContain('Estado: on')
  })

  it('turns platform off and then on', async () => {
    const { createPlatformToggleCommand, isPlatformEnabled } =
      await loadModules()
    const handler = createPlatformToggleCommand('whatsapp')

    // Turn off
    const off = createMockContext({ args: ['off'] })
    handler(off.ctx)
    expect(isPlatformEnabled('whatsapp')).toBe(false)
    expect(off.replies[0]).toContain('agora está *desativado*')

    // Turn off again (already off)
    const offAgain = createMockContext({ args: ['off'] })
    handler(offAgain.ctx)
    expect(offAgain.replies[0]).toContain('já está desativado')

    // Turn on
    const on = createMockContext({ args: ['on'] })
    handler(on.ctx)
    expect(isPlatformEnabled('whatsapp')).toBe(true)
    expect(on.replies[0]).toContain('agora está *ativado* para todos')

    // Turn on again (already on)
    const onAgain = createMockContext({ args: ['on'] })
    handler(onAgain.ctx)
    expect(onAgain.replies[0]).toContain('já está ativado')
  })

  it('works for Discord platform as well', async () => {
    const { createPlatformToggleCommand, isPlatformEnabled } =
      await loadModules()
    const handler = createPlatformToggleCommand('discord')

    const off = createMockContext({
      platform: 'discord',
      command: 'discord',
      args: ['off'],
    })
    handler(off.ctx)
    expect(isPlatformEnabled('discord')).toBe(false)
    expect(off.replies[0]).toContain('Discord agora está *desativado*')
  })
})
