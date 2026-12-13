import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadAiSettingsModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5500000000000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  return await import('./aiSettings.js')
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('aiSettings', () => {
  it('defaults to disabled when no setting row exists', async () => {
    const { isAiEnabled } = await loadAiSettingsModules()
    expect(isAiEnabled()).toBe(false)
  })

  it('flips to true after setAiEnabled(true) and back to false after off', async () => {
    const { isAiEnabled, setAiEnabled } = await loadAiSettingsModules()

    setAiEnabled(true, 'owner-1')
    expect(isAiEnabled()).toBe(true)

    setAiEnabled(false, 'owner-1')
    expect(isAiEnabled()).toBe(false)
  })

  it('upserts the same key without duplicating rows', async () => {
    const { setAiEnabled } = await loadAiSettingsModules()
    const { db } = await import('../../db/index.js')
    const { settings } = await import('../../db/schema.js')

    setAiEnabled(true, 'owner-1')
    setAiEnabled(true, 'owner-2')
    setAiEnabled(false, 'owner-3')

    const rows = db.select().from(settings).all().filter((r) => r.key === 'ai_enabled')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.value).toBe('false')
    expect(rows[0]?.updatedBy).toBe('owner-3')
  })

  it('toggles open and auto sai modes independently', async () => {
    const {
      isAutoSaiEnabled,
      isOpenSaiEnabled,
      setAutoSaiEnabled,
      setOpenSaiEnabled,
    } = await loadAiSettingsModules()

    expect(isOpenSaiEnabled()).toBe(false)
    expect(isAutoSaiEnabled()).toBe(false)

    setOpenSaiEnabled(true, 'owner-1')
    expect(isOpenSaiEnabled()).toBe(true)
    expect(isAutoSaiEnabled()).toBe(false)

    setAutoSaiEnabled(true, 'owner-1')
    expect(isAutoSaiEnabled()).toBe(true)

    setAutoSaiEnabled(false, 'owner-1')
    expect(isAutoSaiEnabled()).toBe(false)
    expect(isOpenSaiEnabled()).toBe(true)
  })
})