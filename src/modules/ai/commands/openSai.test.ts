import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CommandContext } from '../../../core/commands.js'
import type { SpectroAiService } from '../spectroAiService.js'

async function loadOpenSaiModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const { createOpenSaiCommand, createCloseSaiCommand, createAutoSaiCommand } =
    await import('./openSai.js')
  const aiSettings = await import('../aiSettings.js')
  return {
    createOpenSaiCommand,
    createCloseSaiCommand,
    createAutoSaiCommand,
    aiSettings,
  }
}

function createCtx(overrides: Partial<CommandContext> = {}): {
  ctx: CommandContext
  replies: string[]
} {
  const replies: string[] = []
  const ctx: CommandContext = {
    platform: 'whatsapp',
    conversationId: '5511999990000@s.whatsapp.net',
    senderId: '5511999990000@s.whatsapp.net',
    groupJid: '5511999990000@s.whatsapp.net',
    senderJid: '5511999990000@s.whatsapp.net',
    text: '!opensai',
    command: 'opensai',
    args: [],
    isOwner: true,
    isBotAdmin: true,
    lang: 'br',
    reply: (msg: string) => replies.push(msg),
    ...overrides,
  }
  return { ctx, replies }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('opensai / closesai commands', () => {
  it('bloqueia admins e usuarios comuns de usar opensai e closesai', async () => {
    const { createOpenSaiCommand, createCloseSaiCommand, aiSettings } =
      await loadOpenSaiModules()

    const mockService = {
      isConfigured: () => true,
      getActiveAccountName: () => 'principal',
    } as unknown as SpectroAiService

    const openHandler = createOpenSaiCommand(mockService)
    const closeHandler = createCloseSaiCommand()

    const admin = createCtx({ isOwner: false, isBotAdmin: true })
    await openHandler(admin.ctx)
    await closeHandler(admin.ctx)

    expect(admin.replies[0]).toContain('Apenas donos')
    expect(admin.replies[1]).toContain('Apenas donos')
    expect(aiSettings.isOpenSaiEnabled()).toBe(false)
  })

  it('ativa modo aberto + IA com !opensai e fecha com !closesai', async () => {
    const { createOpenSaiCommand, createCloseSaiCommand, aiSettings } =
      await loadOpenSaiModules()

    const mockService = {
      isConfigured: () => true,
      getActiveAccountName: () => 'ruz-pro',
    } as unknown as SpectroAiService

    const openHandler = createOpenSaiCommand(mockService)
    const closeHandler = createCloseSaiCommand()

    const openCall = createCtx({ command: 'opensai' })
    await openHandler(openCall.ctx)
    expect(aiSettings.isOpenSaiEnabled()).toBe(true)
    expect(aiSettings.isAiEnabled()).toBe(true)
    expect(openCall.replies[0]).toContain('Modo aberto *ativado*')
    expect(openCall.replies[0]).toContain('ruz-pro')

    const closeCall = createCtx({ command: 'closesai' })
    await closeHandler(closeCall.ctx)
    expect(aiSettings.isOpenSaiEnabled()).toBe(false)
    expect(closeCall.replies[0]).toContain('Modo aberto *desativado*')
  })

  it('ativa e desativa modo automatico com !autossai on/off/status e bloqueia nao-donos', async () => {
    const { createOpenSaiCommand, createAutoSaiCommand, aiSettings } =
      await loadOpenSaiModules()

    const mockService = {
      isConfigured: () => true,
      getActiveAccountName: () => 'principal',
    } as unknown as SpectroAiService

    const autoHandler = createAutoSaiCommand(mockService)
    const openHandler = createOpenSaiCommand(mockService)

    const nonOwner = createCtx({
      command: 'autossai',
      args: ['on'],
      isOwner: false,
      isBotAdmin: true,
    })
    await autoHandler(nonOwner.ctx)
    expect(nonOwner.replies[0]).toContain('Apenas donos')
    expect(aiSettings.isAutoSaiEnabled()).toBe(false)

    const turnOn = createCtx({ command: 'autossai', args: ['on'] })
    await autoHandler(turnOn.ctx)
    expect(aiSettings.isAutoSaiEnabled()).toBe(true)
    expect(aiSettings.isAiEnabled()).toBe(true)
    expect(turnOn.replies[0]).toContain('Modo automático *ativado*')

    const statusCall = createCtx({ command: 'autossai', args: [] })
    await autoHandler(statusCall.ctx)
    expect(statusCall.replies[0]).toContain('*on*')

    const turnOff = createCtx({ command: 'autossai', args: ['off'] })
    await autoHandler(turnOff.ctx)
    expect(aiSettings.isAutoSaiEnabled()).toBe(false)
    expect(turnOff.replies[0]).toContain('Modo automático *desativado*')

    // Subcomando !opensai auto on/off tambem funciona
    const subOn = createCtx({ command: 'opensai', args: ['auto', 'on'] })
    await openHandler(subOn.ctx)
    expect(aiSettings.isOpenSaiEnabled()).toBe(true)
    expect(aiSettings.isAutoSaiEnabled()).toBe(true)

    const subOff = createCtx({ command: 'opensai', args: ['auto', 'off'] })
    await openHandler(subOff.ctx)
    expect(aiSettings.isAutoSaiEnabled()).toBe(false)
  })
})
