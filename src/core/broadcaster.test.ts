import pino from 'pino'
import { describe, expect, it, vi } from 'vitest'

const listEnabledChannels = vi.hoisted(() => vi.fn())

vi.mock('./channelSettings.js', () => ({ listEnabledChannels }))

import { Broadcaster } from './broadcaster.js'

const logger = pino({ enabled: false })

describe('Broadcaster', () => {
  it('does not wait for WhatsApp before dispatching to Discord', async () => {
    let releaseWhatsapp: ((value: boolean) => void) | undefined
    const whatsappSend = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          releaseWhatsapp = resolve
        })
    )
    const discordSend = vi.fn().mockResolvedValue(true)
    listEnabledChannels.mockReturnValue([
      {
        platform: 'whatsapp',
        externalId: 'group@g.us',
        language: 'br',
      },
      {
        platform: 'discord',
        externalId: '123456789012345678',
        language: 'br',
      },
    ])
    const broadcaster = new Broadcaster(
      [
        { platform: 'whatsapp', sendText: whatsappSend },
        { platform: 'discord', sendText: discordSend },
      ],
      logger
    )

    const delivery = broadcaster.sendToEnabledChannels(() => 'Mensagem')

    expect(whatsappSend).toHaveBeenCalledOnce()
    expect(discordSend).toHaveBeenCalledOnce()

    releaseWhatsapp?.(true)
    await expect(delivery).resolves.toBe(2)
  })

  it('can deliver only to enabled WhatsApp groups', async () => {
    const whatsappSend = vi.fn().mockResolvedValue(true)
    const discordSend = vi.fn().mockResolvedValue(true)
    listEnabledChannels.mockReturnValue([
      {
        platform: 'whatsapp',
        externalId: 'group@g.us',
        language: 'br',
      },
      {
        platform: 'discord',
        externalId: '123456789012345678',
        language: 'br',
      },
    ])
    const broadcaster = new Broadcaster(
      [
        { platform: 'whatsapp', sendText: whatsappSend },
        { platform: 'discord', sendText: discordSend },
      ],
      logger
    )

    await expect(
      broadcaster.sendToEnabledChannels(() => 'Calendario', true, 'whatsapp')
    ).resolves.toBe(1)

    expect(whatsappSend).toHaveBeenCalledWith('group@g.us', 'Calendario', true)
    expect(discordSend).not.toHaveBeenCalled()
  })
})
