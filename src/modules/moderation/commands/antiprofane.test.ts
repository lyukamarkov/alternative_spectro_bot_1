import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CommandContext } from '../../../core/commands.js'

async function loadModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_ADMINS', '5511999991111')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('NODE_ENV', 'test')

  const { handleAntiprofane } = await import('./antiprofane.js')
  const { handleBadwords } = await import('./badwords.js')
  const { handleStrikes, handleClearStrikes } = await import('./strikes.js')
  const { getProfanitySettings } = await import(
    '../services/profanitySettings.js'
  )
  const { listCustomBadwords } = await import('../services/profanityEngine.js')
  const { recordStrike } = await import('../services/strikeService.js')

  return {
    handleAntiprofane,
    handleBadwords,
    handleStrikes,
    handleClearStrikes,
    getProfanitySettings,
    listCustomBadwords,
    recordStrike,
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
    text: '!antiprofane',
    command: 'antiprofane',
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

describe('moderation commands', () => {
  it('blocks non-admin users from antiprofane and badwords', async () => {
    const { handleAntiprofane, handleBadwords } = await loadModules()

    const { ctx: c1, replies: r1 } = createMockContext({ isBotAdmin: false })
    await handleAntiprofane(c1)
    expect(r1[0]).toContain('Apenas donos e administradores autorizados')

    const { ctx: c2, replies: r2 } = createMockContext({ isBotAdmin: false })
    await handleBadwords(c2)
    expect(r2[0]).toContain('Apenas donos e administradores autorizados')
  })

  it('toggles antiprofane on and off and checks status', async () => {
    const { handleAntiprofane, getProfanitySettings } = await loadModules()

    // Turn ON
    const { ctx: cOn, replies: rOn } = createMockContext({ args: ['on'] })
    await handleAntiprofane(cOn)
    expect(rOn[0]).toContain('Filtro anti-palavrão *ativado*')

    let settings = await getProfanitySettings('whatsapp', cOn.conversationId)
    expect(settings?.enabled).toBe(true)

    // Status
    const { ctx: cStatus, replies: rStatus } = createMockContext({
      args: ['status'],
    })
    await handleAntiprofane(cStatus)
    expect(rStatus[0]).toContain('*Filtro Anti-Palavrão - Status*')
    expect(rStatus[0]).toContain('Status: ON')

    // Turn OFF
    const { ctx: cOff, replies: rOff } = createMockContext({ args: ['off'] })
    await handleAntiprofane(cOff)
    expect(rOff[0]).toContain('Filtro anti-palavrão *desativado*')

    settings = await getProfanitySettings('whatsapp', cOff.conversationId)
    expect(settings?.enabled).toBe(false)
  })

  it('manages custom badwords with add, list and del', async () => {
    const { handleBadwords, listCustomBadwords } = await loadModules()

    // Add word
    const { ctx: cAdd, replies: rAdd } = createMockContext({
      args: ['add', 'trouxa'],
    })
    await handleBadwords(cAdd)
    expect(rAdd[0]).toContain('adicionada')
    expect(rAdd[0]).toContain('trouxa')

    const words = await listCustomBadwords()
    expect(words).toContain('trouxa')

    // List words
    const { ctx: cList, replies: rList } = createMockContext({
      args: ['list'],
    })
    await handleBadwords(cList)
    expect(rList[0]).toContain('trouxa')

    // Del word
    const { ctx: cDel, replies: rDel } = createMockContext({
      args: ['del', 'trouxa'],
    })
    await handleBadwords(cDel)
    expect(rDel[0]).toContain('removida')
  })

  it('checks and clears member strikes', async () => {
    const { handleStrikes, handleClearStrikes, recordStrike } =
      await loadModules()

    const target = '5511777771234@s.whatsapp.net'
    const conversationId = '120363000000000000@g.us'

    await recordStrike('whatsapp', conversationId, target, 3)
    await recordStrike('whatsapp', conversationId, target, 3)

    // Check strikes
    const { ctx: cCheck, replies: rCheck } = createMockContext({
      args: [target],
    })
    await handleStrikes(cCheck)
    expect(rCheck[0]).toContain('*Status de Advertências*')
    expect(rCheck[0]).toContain('2/3')

    // Clear strikes
    const { ctx: cClear, replies: rClear } = createMockContext({
      args: [target],
    })
    await handleClearStrikes(cClear)
    expect(rClear[0]).toContain('Advertências zeradas')

    // Check strikes after clear
    const { ctx: cAfter, replies: rAfter } = createMockContext({
      args: [target],
    })
    await handleStrikes(cAfter)
    expect(rAfter[0]).toContain('0/3')
  })
})
