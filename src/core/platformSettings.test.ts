import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadPlatformSettingsModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5500000000000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  return await import('./platformSettings.js')
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('platformSettings', () => {
  it('defaults to enabled when no setting row exists', async () => {
    const { isPlatformEnabled } = await loadPlatformSettingsModules()
    expect(isPlatformEnabled('whatsapp')).toBe(true)
    expect(isPlatformEnabled('discord')).toBe(true)
  })

  it('flips to false after setPlatformEnabled(false) and back to true after on', async () => {
    const { isPlatformEnabled, setPlatformEnabled } =
      await loadPlatformSettingsModules()

    setPlatformEnabled('whatsapp', false, 'owner-1')
    expect(isPlatformEnabled('whatsapp')).toBe(false)
    // discord permanece inalterado (true)
    expect(isPlatformEnabled('discord')).toBe(true)

    setPlatformEnabled('whatsapp', true, 'owner-1')
    expect(isPlatformEnabled('whatsapp')).toBe(true)

    setPlatformEnabled('discord', false, 'owner-1')
    expect(isPlatformEnabled('discord')).toBe(false)
    expect(isPlatformEnabled('whatsapp')).toBe(true)
  })

  it('upserts the same platform key without duplicating rows', async () => {
    const { setPlatformEnabled } = await loadPlatformSettingsModules()
    const { db } = await import('../db/index.js')
    const { settings } = await import('../db/schema.js')

    setPlatformEnabled('whatsapp', false, 'owner-1')
    setPlatformEnabled('whatsapp', false, 'owner-2')
    setPlatformEnabled('whatsapp', true, 'owner-3')

    const rows = db
      .select()
      .from(settings)
      .all()
      .filter((r) => r.key === 'platform_whatsapp_enabled')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.value).toBe('true')
    expect(rows[0]?.updatedBy).toBe('owner-3')
  })
})
