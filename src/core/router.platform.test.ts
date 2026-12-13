import { afterEach, describe, expect, it, vi } from 'vitest'

import type { IncomingCommand } from './commands.js'
import type { IncomingMessage, WaClient } from './waClient.js'

async function loadRouterModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_ADMINS', '5511999991111')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const { Router } = await import('./router.js')
  const { setPlatformEnabled } = await import('./platformSettings.js')
  const { setAutoSaiEnabled, setOpenSaiEnabled } = await import(
    '../modules/ai/aiSettings.js'
  )
  const { logger } = await import('./logger.js')

  return {
    Router,
    setPlatformEnabled,
    setAutoSaiEnabled,
    setOpenSaiEnabled,
    logger,
  }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('Router platform-level filtering', () => {
  it('allows common users when platform is ON', async () => {
    const { Router, logger } = await loadRouterModules()
    const router = new Router(logger)

    let executed = false
    router.register('ping', () => {
      executed = true
    })

    const incoming: IncomingCommand = {
      platform: 'whatsapp',
      conversationId: '120363000000000000@g.us',
      senderId: '5511888888888@s.whatsapp.net',
      permissionId: '5511888888888',
      text: '!ping',
      enabled: true,
      lang: 'br',
      reply: () => {},
    }

    await router.handleCommand(incoming)
    expect(executed).toBe(true)
  })

  it('silently ignores common users when platform is OFF', async () => {
    const { Router, setPlatformEnabled, logger } = await loadRouterModules()
    setPlatformEnabled('whatsapp', false, 'owner-test')

    const router = new Router(logger)

    let executed = false
    router.register('ping', () => {
      executed = true
    })

    const incoming: IncomingCommand = {
      platform: 'whatsapp',
      conversationId: '120363000000000000@g.us',
      senderId: '5511888888888@s.whatsapp.net',
      permissionId: '5511888888888',
      text: '!ping',
      enabled: true,
      lang: 'br',
      reply: () => {},
    }

    await router.handleCommand(incoming)
    expect(executed).toBe(false)
  })

  it('allows authorized admins and owners when platform is OFF', async () => {
    const { Router, setPlatformEnabled, logger } = await loadRouterModules()
    setPlatformEnabled('whatsapp', false, 'owner-test')

    const router = new Router(logger)

    let pingExecutedByAdmin = false
    let pingExecutedByOwner = false
    router.register('ping', (ctx) => {
      if (ctx.isOwner) pingExecutedByOwner = true
      else if (ctx.isBotAdmin) pingExecutedByAdmin = true
    })

    const adminIncoming: IncomingCommand = {
      platform: 'whatsapp',
      conversationId: '120363000000000000@g.us',
      senderId: '5511999991111@s.whatsapp.net',
      permissionId: '5511999991111',
      text: '!ping',
      enabled: true,
      lang: 'br',
      reply: () => {},
    }

    await router.handleCommand(adminIncoming)
    expect(pingExecutedByAdmin).toBe(true)

    const ownerIncoming: IncomingCommand = {
      platform: 'whatsapp',
      conversationId: '120363000000000000@g.us',
      senderId: '5511999990000@s.whatsapp.net',
      permissionId: '5511999990000',
      text: '!ping',
      enabled: true,
      lang: 'br',
      reply: () => {},
    }

    await router.handleCommand(ownerIncoming)
    expect(pingExecutedByOwner).toBe(true)
  })

  it('libera apenas !sai em DM e grupos nao autorizados quando !opensai esta ativo', async () => {
    const { Router, setOpenSaiEnabled, logger } = await loadRouterModules()
    const router = new Router(logger)

    const calls: string[] = []
    router.register('sai', (ctx) => {
      calls.push(`sai:${ctx.conversationId}:${ctx.isDirectMessage ? 'dm' : 'group'}`)
    })
    router.register('ping', () => {
      calls.push('ping')
    })
    router.register('opensai', () => {
      calls.push('opensai')
    })

    const mockWaClient = {
      resolvePhoneAsync: async (_chat: string, sender: string) =>
        sender.split('@')[0] ?? '',
      getDisplayName: () => undefined,
      sendText: async () => true,
      sendMedia: async () => true,
    } as unknown as WaClient

    const dmSaiMsg = {
      key: {
        remoteJid: '5511777776666@s.whatsapp.net',
        fromMe: false,
      },
      pushName: 'Visitante',
      message: { conversation: '!sai ola' },
    } as unknown as IncomingMessage

    const dmPingMsg = {
      key: {
        remoteJid: '5511777776666@s.whatsapp.net',
        fromMe: false,
      },
      message: { conversation: '!ping' },
    } as unknown as IncomingMessage

    const ownerDmOpenSaiMsg = {
      key: {
        remoteJid: '5511999990000@s.whatsapp.net',
        fromMe: false,
      },
      message: { conversation: '!opensai' },
    } as unknown as IncomingMessage

    // Com !opensai fechado: DM comum nao executa !sai nem !ping, mas dono executa !opensai
    await router.handle(dmSaiMsg, mockWaClient)
    await router.handle(dmPingMsg, mockWaClient)
    await router.handle(ownerDmOpenSaiMsg, mockWaClient)
    expect(calls).toEqual(['opensai'])

    // Com !opensai aberto: DM e grupo nao habilitado executam !sai, mas continuam bloqueando !ping
    setOpenSaiEnabled(true, '5511999990000')
    await router.handle(dmSaiMsg, mockWaClient)
    await router.handle(dmPingMsg, mockWaClient)
    await router.handleCommand({
      platform: 'whatsapp',
      conversationId: 'grupo-fechado@g.us',
      senderId: '5511777776666@s.whatsapp.net',
      permissionId: '5511777776666',
      text: '!sai teste grupo',
      enabled: false,
      lang: 'br',
      reply: () => {},
    })

    expect(calls).toEqual([
      'opensai',
      'sai:5511777776666@s.whatsapp.net:dm',
      'sai:grupo-fechado@g.us:group',
    ])
  })

  it('aciona !sai sem prefixo quando !autossai on esta ativo e obedece !autossai off', async () => {
    const {
      Router,
      setAutoSaiEnabled,
      setOpenSaiEnabled,
      logger,
    } = await loadRouterModules()
    const router = new Router(logger)

    const saiCalls: Array<{ text: string; auto?: boolean; chat: string }> = []
    router.register('sai', (ctx) => {
      saiCalls.push({
        text: ctx.args.join(' '),
        auto: ctx.autoTriggered,
        chat: ctx.conversationId,
      })
    })
    router.register('autossai', (ctx) => {
      if (ctx.isOwner && ctx.args[0] === 'off') {
        setAutoSaiEnabled(false, ctx.senderId)
      }
    })

    const mockWaClient = {
      resolvePhoneAsync: async (_chat: string, sender: string) =>
        sender.split('@')[0] ?? '',
      getDisplayName: () => undefined,
      isBotJid: (jid: string) =>
        jid.startsWith('5511999998888@') || jid.startsWith('999888777@'),
      sendText: async () => true,
      sendMedia: async () => true,
    } as unknown as WaClient

    const visitorDm = {
      key: { remoteJid: '5511777776666@s.whatsapp.net', fromMe: false },
      pushName: 'Visitante',
      message: { conversation: 'oi spectro tudo bem?' },
    } as unknown as IncomingMessage

    const ownerSelfPlain = {
      key: { remoteJid: '5511999998888@s.whatsapp.net', fromMe: true },
      message: { conversation: 'oi mae' },
    } as unknown as IncomingMessage

    const groupNoMention = {
      key: {
        remoteJid: '120363000000000000@g.us',
        participant: '5511777776666@s.whatsapp.net',
        fromMe: false,
      },
      message: { conversation: 'conversa aleatoria do grupo' },
    } as unknown as IncomingMessage

    const groupWithMention = {
      key: {
        remoteJid: '120363000000000000@g.us',
        participant: '5511777776666@s.whatsapp.net',
        fromMe: false,
      },
      message: {
        extendedTextMessage: {
          text: '@999888777 me ajuda com um release',
          contextInfo: { mentionedJid: ['999888777@lid'] },
        },
      },
    } as unknown as IncomingMessage

    const ownerAutoOffCmd = {
      key: { remoteJid: '5511999990000@s.whatsapp.net', fromMe: false },
      message: { conversation: '!autossai off' },
    } as unknown as IncomingMessage

    setOpenSaiEnabled(true, '5511999990000')
    setAutoSaiEnabled(true, '5511999990000')

    await router.handle(visitorDm, mockWaClient)
    await router.handle(ownerSelfPlain, mockWaClient)
    await router.handle(groupNoMention, mockWaClient)
    await router.handle(groupWithMention, mockWaClient)

    expect(saiCalls).toEqual([
      {
        text: 'oi spectro tudo bem?',
        auto: true,
        chat: '5511777776666@s.whatsapp.net',
      },
      {
        text: 'me ajuda com um release',
        auto: true,
        chat: '120363000000000000@g.us',
      },
    ])

    // Comando explicito !autossai off tem prioridade mesmo com modo auto ligado
    await router.handle(ownerAutoOffCmd, mockWaClient)
    await router.handle(visitorDm, mockWaClient)
    expect(saiCalls).toHaveLength(2)
  })

  it('normaliza atalhos !outreach61/!divulgar61/!divulgacao61 mantendo texto bruto e liberando para dono em chat desabilitado', async () => {
    const { Router, logger } = await loadRouterModules()
    const router = new Router(logger)

    const calls: Array<{ args: string[]; text: string; isOwner: boolean }> = []
    router.register('outreach', (ctx) => {
      calls.push({ args: ctx.args, text: ctx.text, isOwner: ctx.isOwner })
    })

    const mockWaClient = {
      resolvePhoneAsync: async (_chat: string, sender: string) =>
        sender.split('@')[0] ?? '',
      getDisplayName: () => undefined,
      sendText: async () => true,
      sendMedia: async () => true,
    } as unknown as WaClient

    await router.handle(
      {
        key: { remoteJid: '5511999990000@s.whatsapp.net', fromMe: false },
        message: { conversation: '!outreach61 Olá\nMundo' },
      } as unknown as IncomingMessage,
      mockWaClient
    )

    await router.handle(
      {
        key: { remoteJid: '5511999990000@s.whatsapp.net', fromMe: false },
        message: { conversation: '!divulgacao62 Teste Goias' },
      } as unknown as IncomingMessage,
      mockWaClient
    )

    // Visitante em PV nao habilitado continua bloqueado no router
    await router.handle(
      {
        key: { remoteJid: '5511777776666@s.whatsapp.net', fromMe: false },
        message: { conversation: '!outreach61 bloqueado' },
      } as unknown as IncomingMessage,
      mockWaClient
    )

    expect(calls).toEqual([
      { args: ['61', 'Olá', 'Mundo'], text: '!outreach61 Olá\nMundo', isOwner: true },
      { args: ['62', 'Teste', 'Goias'], text: '!divulgacao62 Teste Goias', isOwner: true },
    ])
  })

  it('permite que donos executem !menu, !owner, !admin, !ping e !help em PV desabilitado mantendo bloqueio para nao-donos', async () => {
    const { Router, logger } = await loadRouterModules()
    const router = new Router(logger)

    const executed: Array<{ command: string; sender: string }> = []
    for (const cmd of ['menu', 'owner', 'dono', 'admin', 'adm', 'ping', 'help']) {
      router.register(cmd, (ctx) => {
        executed.push({ command: ctx.command, sender: ctx.senderId })
      })
    }

    const mockWaClient = {
      resolvePhoneAsync: async (_chat: string, sender: string) =>
        sender.split('@')[0] ?? '',
      getDisplayName: () => undefined,
      sendText: async () => true,
      sendMedia: async () => true,
    } as unknown as WaClient

    for (const text of ['!menu', '!owner', '!ping', '!help']) {
      await router.handle(
        {
          key: { remoteJid: '5511999990000@s.whatsapp.net', fromMe: false },
          message: { conversation: text },
        } as unknown as IncomingMessage,
        mockWaClient
      )
      await router.handle(
        {
          key: { remoteJid: '5511777776666@s.whatsapp.net', fromMe: false },
          message: { conversation: text },
        } as unknown as IncomingMessage,
        mockWaClient
      )
    }

    expect(executed).toEqual([
      { command: 'menu', sender: '5511999990000@s.whatsapp.net' },
      { command: 'owner', sender: '5511999990000@s.whatsapp.net' },
      { command: 'ping', sender: '5511999990000@s.whatsapp.net' },
      { command: 'help', sender: '5511999990000@s.whatsapp.net' },
    ])
  })
})
