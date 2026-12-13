import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadOutreachSettingsModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5561999990000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  return await import('./outreachSettings.js')
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('outreachSettings', () => {
  it('returns documented defaults before any configuration is changed', async () => {
    const { getOutreachConfig, OUTREACH_DEFAULTS } =
      await loadOutreachSettingsModules()

    expect(getOutreachConfig()).toEqual(OUTREACH_DEFAULTS)
  })

  it('persists count, mode, maxAttempts, delays and digitRange in SQLite', async () => {
    const {
      getOutreachConfig,
      setOutreachCheckDelayRange,
      setOutreachCount,
      setOutreachDelayRange,
      setOutreachDigitRange,
      setOutreachMaxAttempts,
      setOutreachMode,
    } = await loadOutreachSettingsModules()

    setOutreachCount(25, 'owner-1')
    setOutreachMode('attempts', 'owner-1')
    setOutreachMaxAttempts(250, 'owner-1')
    setOutreachDelayRange(15, 30, 'owner-1')
    setOutreachCheckDelayRange(2, 5, 'owner-1')
    setOutreachDigitRange('8-9', 'owner-1')

    expect(getOutreachConfig()).toEqual({
      count: 25,
      mode: 'tentativas',
      maxAttempts: 250,
      delayMinSec: 15,
      delayMaxSec: 30,
      checkDelayMinSec: 2,
      checkDelayMaxSec: 5,
      digitRange: '8-9',
    })

    expect(setOutreachMode('valid', 'owner-1')).toBe('validos')
    expect(setOutreachMode('tentativas', 'owner-1')).toBe('tentativas')
    expect(setOutreachMode('validos', 'owner-1')).toBe('validos')
  })

  it('rejects invalid limits, modes, digit ranges and inverted intervals', async () => {
    const {
      setOutreachCheckDelayRange,
      setOutreachCount,
      setOutreachDelayRange,
      setOutreachDigitRange,
      setOutreachMaxAttempts,
      setOutreachMode,
    } = await loadOutreachSettingsModules()

    expect(() => setOutreachCount(0, 'owner-1')).toThrow()
    expect(() => setOutreachCount(501, 'owner-1')).toThrow()
    expect(() => setOutreachMode('invalid', 'owner-1')).toThrow()
    expect(() => setOutreachMaxAttempts(0, 'owner-1')).toThrow()
    expect(() => setOutreachDelayRange(4, 10, 'owner-1')).toThrow()
    expect(() => setOutreachDelayRange(30, 15, 'owner-1')).toThrow()
    expect(() => setOutreachCheckDelayRange(0, 5, 'owner-1')).toThrow()
    expect(() => setOutreachCheckDelayRange(10, 5, 'owner-1')).toThrow()
    expect(() => setOutreachDigitRange('2-5', 'owner-1')).toThrow()
  })
})
