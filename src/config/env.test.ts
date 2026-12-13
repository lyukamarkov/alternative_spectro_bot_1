import { afterEach, describe, expect, it, vi } from 'vitest'

const baseEnv: NodeJS.ProcessEnv = {
  BOT_OWNERS: '5500000000000',
  BOT_PREFIX: '!',
  DISCORD_ENABLED: 'false',
  NODE_ENV: 'test',
  PAIRING_METHOD: 'qr',
  WA_CLIENT: 'baileys',
}

async function loadParseEnv(): Promise<typeof import('./env.js').parseEnv> {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5500000000000')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')

  const { parseEnv } = await import('./env.js')
  return parseEnv
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('env parsing', () => {
  it('allows WA_CLIENT=mock without BOT_PHONE even when pairing code is configured', async () => {
    const parseEnv = await loadParseEnv()

    const env = parseEnv({
      ...baseEnv,
      PAIRING_METHOD: 'code',
      WA_CLIENT: 'mock',
    })

    expect(env.WA_CLIENT).toBe('mock')
    expect(env.BOT_PHONE).toBeUndefined()
  })

  it('requires BOT_PHONE for real Baileys pairing by code', async () => {
    const parseEnv = await loadParseEnv()

    expect(() =>
      parseEnv({
        ...baseEnv,
        BOT_PHONE: '',
        PAIRING_METHOD: 'code',
        WA_CLIENT: 'baileys',
      })
    ).toThrow(/BOT_PHONE/)
  })

  it('rejects inverted outbound timing ranges', async () => {
    const parseEnv = await loadParseEnv()

    expect(() =>
      parseEnv({
        ...baseEnv,
        OUTBOUND_JITTER_MAX_MS: '1000',
        OUTBOUND_JITTER_MIN_MS: '2000',
      })
    ).toThrow(/OUTBOUND_JITTER_MIN_MS/)
  })
})
