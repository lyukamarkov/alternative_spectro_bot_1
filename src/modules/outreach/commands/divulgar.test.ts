import { afterEach, describe, expect, it, vi } from 'vitest'
import pino from 'pino'

import type { CommandContext } from '../../../core/commands.js'
import { MockWaClient } from '../../../core/mockWaClient.js'

async function loadDivulgarTestModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5561999990000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const { createDivulgarCommand, extractOutreachCampaignInput } = await import(
    './divulgar.js'
  )
  const { OutreachService } = await import('../services/outreachService.js')
  const { setOutreachCount } = await import('../services/outreachSettings.js')

  const logger = pino({ level: 'silent' })
  const waClient = new MockWaClient({ logger })
  const outreachService = new OutreachService({
    waClient,
    logger,
    sleepFn: async () => {},
  })

  return {
    createDivulgarCommand,
    extractOutreachCampaignInput,
    outreachService,
    waClient,
    setOutreachCount,
  }
}

function createContext(overrides: Partial<CommandContext> = {}): {
  ctx: CommandContext
  replies: string[]
} {
  const replies: string[] = []
  const ctx: CommandContext = {
    platform: 'whatsapp',
    conversationId: '5561999990000@s.whatsapp.net',
    senderId: '5561999990000@s.whatsapp.net',
    groupJid: '5561999990000@s.whatsapp.net',
    senderJid: '5561999990000@s.whatsapp.net',
    text: '!outreach',
    command: 'outreach',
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

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('divulgar command', () => {
  it('blocks non-owners and non-whatsapp platforms', async () => {
    const { createDivulgarCommand, outreachService } =
      await loadDivulgarTestModules()
    const handler = createDivulgarCommand(outreachService)

    const nonOwner = createContext({ isOwner: false, isBotAdmin: true })
    handler(nonOwner.ctx)
    expect(nonOwner.replies[0]).toContain('Apenas donos')

    const discordCtx = createContext({ platform: 'discord', isOwner: true })
    handler(discordCtx.ctx)
    expect(discordCtx.replies[0]).toContain('exclusivo para WhatsApp')
  })

  it('extracts raw multiline formatting cleanly for spaced and shortcut formats', async () => {
    const { extractOutreachCampaignInput } = await loadDivulgarTestModules()

    expect(
      extractOutreachCampaignInput(
        '!outreach 61 *Lançamento*\n\nOuça agora: https://ruz.fm 🔥',
        '!'
      )
    ).toEqual({
      ddd: '61',
      message: '*Lançamento*\n\nOuça agora: https://ruz.fm 🔥',
    })

    expect(
      extractOutreachCampaignInput('!outreach61\nLinha A\nLinha B', '!')
    ).toEqual({
      ddd: '61',
      message: 'Linha A\nLinha B',
    })

    expect(
      extractOutreachCampaignInput(
        '!divulgar 61 *Lançamento*\n\nOuça agora: https://ruz.fm 🔥',
        '!'
      )
    ).toEqual({
      ddd: '61',
      message: '*Lançamento*\n\nOuça agora: https://ruz.fm 🔥',
    })

    expect(
      extractOutreachCampaignInput(
        '!divulgar61\nLinha 1\nLinha 2',
        '!'
      )
    ).toEqual({
      ddd: '61',
      message: 'Linha 1\nLinha 2',
    })

    expect(
      extractOutreachCampaignInput('!divulgacao62 {Oi|Olá} pessoal', '!')
    ).toEqual({
      ddd: '62',
      message: '{Oi|Olá} pessoal',
    })
  })

  it('handles English configuration subcommands, Portuguese aliases, and status output', async () => {
    const { createDivulgarCommand, outreachService } =
      await loadDivulgarTestModules()
    const handler = createDivulgarCommand(outreachService)

    const cases: Array<{ args: string[]; expected: string }> = [
      { args: ['count', '15'], expected: '15' },
      { args: ['qtd', '20'], expected: '20' },
      { args: ['mode', 'attempts'], expected: 'attempts' },
      { args: ['modo', 'valid'], expected: 'valid' },
      { args: ['max', '200'], expected: '200' },
      { args: ['delay', '12', '25'], expected: '12s a 25s' },
      { args: ['checkdelay', '2', '6'], expected: '2s a 6s' },
      { args: ['range', '8-9'], expected: '8-9' },
      { args: ['faixa', '6-9'], expected: '6-9' },
      { args: ['ddds', 'df'], expected: '61' },
      { args: ['stop'], expected: 'Não há nenhuma campanha ativa' },
      { args: ['help'], expected: '!outreach <ddd>' },
    ]

    for (const testCase of cases) {
      const { ctx, replies } = createContext({
        args: testCase.args,
        text: `!outreach ${testCase.args.join(' ')}`,
      })
      handler(ctx)
      expect(replies[0]).toContain(testCase.expected)
    }

    const statusRun = createContext({
      args: ['status'],
      text: '!outreach status',
    })
    handler(statusRun.ctx)
    expect(statusRun.replies[0]).toContain('valid')
    expect(statusRun.replies[0]).toContain('20')
    expect(statusRun.replies[0]).toContain('6-9')
  })

  it('starts a campaign from !outreach61 preserving newlines in sent message', async () => {
    const {
      createDivulgarCommand,
      outreachService,
      waClient,
      setOutreachCount,
    } = await loadDivulgarTestModules()

    setOutreachCount(1, 'owner-1')
    const sentMessages: string[] = []
    const origSendText = waClient.sendText.bind(waClient)
    waClient.sendText = async (jid, text, automated) => {
      sentMessages.push(text)
      return await origSendText(jid, text, automated)
    }

    const handler = createDivulgarCommand(outreachService)
    const { ctx, replies } = createContext({
      args: ['61', 'Linha', '1', 'Linha', '2'],
      text: '!outreach61 Linha 1\n\nLinha 2',
    })

    handler(ctx)
    await outreachService.waitForActiveCampaign()

    expect(replies[0]).toContain('Campanha #1 iniciada')
    expect(replies[1]).toContain('Concluída')
    expect(sentMessages).toEqual(['Linha 1\n\nLinha 2'])
  })
})
