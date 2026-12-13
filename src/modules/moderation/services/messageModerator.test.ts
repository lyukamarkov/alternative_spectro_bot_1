import { afterEach, describe, expect, it, vi } from 'vitest'
import type { IncomingMessage } from '../../../core/waClient.js'

async function loadModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_ADMINS', '5511999991111')
  vi.stubEnv('BOT_PHONE', '5511999992222')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('NODE_ENV', 'test')

  const { moderateWhatsAppMessage } = await import('./messageModerator.js')
  const { setProfanitySettings } = await import('./profanitySettings.js')
  const { MockWaClient } = await import('../../../core/mockWaClient.js')
  const { logger } = await import('../../../core/logger.js')

  const mockClient = new MockWaClient({ logger })
  return { moderateWhatsAppMessage, setProfanitySettings, mockClient, logger }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

function createWhatsAppMessage(
  text: string,
  participant = '5511777770001@s.whatsapp.net',
  group = '120363000000000000@g.us'
): IncomingMessage {
  return {
    key: {
      remoteJid: group,
      participant,
      fromMe: false,
      id: 'MSG_' + Math.random().toString(36).substring(7),
    },
    message: {
      conversation: text,
    },
  } as unknown as IncomingMessage
}

describe('messageModerator (WhatsApp)', () => {
  it('does not moderate when antiprofane is disabled in group', async () => {
    const { moderateWhatsAppMessage, setProfanitySettings, mockClient, logger } =
      await loadModules()

    const groupJid = '120363000000000001@g.us'
    await setProfanitySettings('whatsapp', groupJid, {
      enabled: false,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    const msg = createWhatsAppMessage('vai se fuder porra', undefined, groupJid)
    const moderated = await moderateWhatsAppMessage(msg, mockClient, logger)

    expect(moderated).toBe(false)
    expect(mockClient.deletedMessages).toHaveLength(0)
  })

  it('does not moderate immune owners or admins even when filter is on', async () => {
    const { moderateWhatsAppMessage, setProfanitySettings, mockClient, logger } =
      await loadModules()

    const groupJid = '120363000000000002@g.us'
    await setProfanitySettings('whatsapp', groupJid, {
      enabled: true,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    // Owner participant
    const ownerMsg = createWhatsAppMessage(
      'isso e uma porra',
      '5511999990000@s.whatsapp.net',
      groupJid
    )
    const moderated = await moderateWhatsAppMessage(ownerMsg, mockClient, logger)

    expect(moderated).toBe(false)
    expect(mockClient.deletedMessages).toHaveLength(0)
  })

  it('deletes offensive message and warns participant', async () => {
    const { moderateWhatsAppMessage, setProfanitySettings, mockClient, logger } =
      await loadModules()

    const groupJid = '120363000000000003@g.us'
    const participant = '5511777770001@s.whatsapp.net'
    await setProfanitySettings('whatsapp', groupJid, {
      enabled: true,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    const msg = createWhatsAppMessage('que caralho de musica', participant, groupJid)
    const moderated = await moderateWhatsAppMessage(msg, mockClient, logger)

    expect(moderated).toBe(true)
    expect(mockClient.deletedMessages).toHaveLength(1)
    expect(mockClient.deletedMessages[0]?.groupJid).toBe(groupJid)
  })

  it('kicks participant upon reaching 3 strikes when punishment is kick', async () => {
    const { moderateWhatsAppMessage, setProfanitySettings, mockClient, logger } =
      await loadModules()

    const groupJid = '120363000000000004@g.us'
    const participant = '5511777770002@s.whatsapp.net'
    await setProfanitySettings('whatsapp', groupJid, {
      enabled: true,
      punishment: 'kick',
      maxStrikes: 3,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    mockClient.mockParticipants = [
      { id: participant, admin: null },
    ]

    // Strike 1
    const m1 = createWhatsAppMessage('porra', participant, groupJid)
    await moderateWhatsAppMessage(m1, mockClient, logger)

    // Strike 2
    const m2 = createWhatsAppMessage('caralho', participant, groupJid)
    await moderateWhatsAppMessage(m2, mockClient, logger)

    // Strike 3
    const m3 = createWhatsAppMessage('merda', participant, groupJid)
    const mod3 = await moderateWhatsAppMessage(m3, mockClient, logger)

    expect(mod3).toBe(true)
    expect(mockClient.deletedMessages).toHaveLength(3)
  })
})
