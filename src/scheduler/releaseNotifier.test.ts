import pino from 'pino'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Broadcaster } from '../core/broadcaster.js'

const logger = pino({ enabled: false })

async function loadReleaseNotifierTestModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5500000000000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const [{ db }, { releases }, { sendCurrentCalendar }] = await Promise.all([
    import('../db/index.js'),
    import('../db/schema.js'),
    import('./releaseNotifier.js'),
  ])

  return { db, releases, sendCurrentCalendar }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('sendCurrentCalendar', () => {
  it('sends the current calendar only to enabled WhatsApp groups', async () => {
    const { db, releases, sendCurrentCalendar } =
      await loadReleaseNotifierTestModules()
    db.insert(releases)
      .values({
        date: '2099-08-01',
        title: 'EL RENO',
        artist: 'DJ RXSTH',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .run()

    const sendToEnabledChannels = vi.fn().mockResolvedValue(2)
    const broadcaster = {
      sendToEnabledChannels,
    } as unknown as Broadcaster

    await sendCurrentCalendar(broadcaster, logger)

    expect(sendToEnabledChannels).toHaveBeenCalledWith(
      expect.any(Function),
      true,
      'whatsapp'
    )
    const formatMessage = sendToEnabledChannels.mock.calls[0]?.[0] as (
      lang: 'br'
    ) => string
    expect(formatMessage('br')).toContain('EL RENO')
    expect(db.select().from(releases).all()).toHaveLength(1)
  })
})
