import { existsSync, unlinkSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const TEST_SESSION_FILE = path.join(
  os.tmpdir(),
  `spectro-test-gemini-session-${process.pid}.json`
)

async function loadStore() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')
  vi.stubEnv('GEMINI_WEB_COOKIE_PSID', '')
  vi.stubEnv('GEMINI_WEB_COOKIE_PSIDTS', '')
  vi.stubEnv('GEMINI_SESSION_FILE', TEST_SESSION_FILE)

  return await import('./geminiSessionStore.js')
}

function cleanupSessionFile(): void {
  if (existsSync(TEST_SESSION_FILE)) {
    try {
      unlinkSync(TEST_SESSION_FILE)
    } catch {
      // ignore
    }
  }
}

describe('geminiSessionStore', () => {
  beforeEach(() => {
    cleanupSessionFile()
  })

  afterEach(() => {
    cleanupSessionFile()
    vi.unstubAllEnvs()
  })

  it('salva e recupera cookies de sessao no arquivo local', async () => {
    const store = await loadStore()
    expect(store.hasGeminiSession()).toBe(false)

    store.setGeminiCookies({
      secure1PSID: 'test-psid-token-12345',
      secure1PSIDTS: 'test-psidts-token-67890',
    })

    expect(store.hasGeminiSession()).toBe(true)
    expect(store.getActiveGeminiAccountName()).toBe('principal')

    const session = store.getGeminiCookies()
    expect(session).not.toBeNull()
    expect(session?.secure1PSID).toBe('test-psid-token-12345')
    expect(session?.secure1PSIDTS).toBe('test-psidts-token-67890')
    expect(session?.updatedAt).toBeDefined()
  })

  it('gerencia multiplas contas, troca ativa, Gem metadata e remocao', async () => {
    const store = await loadStore()

    store.saveGeminiAccount('Ruz Main', {
      secure1PSID: 'psid-main',
      secure1PSIDTS: 'psidts-main',
    })
    store.saveGeminiAccount(
      'Reserva',
      {
        secure1PSID: 'psid-reserva',
      },
      false
    )

    const listed = store.listGeminiAccounts()
    expect(listed.activeAccount).toBe('ruz-main')
    expect(listed.accounts.map((a) => a.name)).toEqual(['reserva', 'ruz-main'])

    store.updateGeminiAccountGem('ruz-main', 'gem-123', 'hash-abc')
    expect(store.getActiveGeminiAccount()?.gemId).toBe('gem-123')
    expect(store.getActiveGeminiAccount()?.gemPromptHash).toBe('hash-abc')

    expect(store.setActiveGeminiAccount('reserva')).toBe(true)
    expect(store.getActiveGeminiAccountName()).toBe('reserva')
    expect(store.getGeminiCookies()?.secure1PSID).toBe('psid-reserva')

    expect(store.setActiveGeminiAccount('inexistente')).toBe(false)

    expect(store.deleteGeminiAccount('reserva')).toBe(true)
    expect(store.getActiveGeminiAccountName()).toBe('ruz-main')
  })

  it('mantem compatibilidade ao ler formato legado de conta unica', async () => {
    const store = await loadStore()

    // Garante diretorio data/ e escreve formato antigo
    store.saveGeminiAccount('tmp', { secure1PSID: 'tmp' })
    writeFileSync(
      TEST_SESSION_FILE,
      JSON.stringify({
        secure1PSID: 'legacy-psid',
        secure1PSIDTS: 'legacy-psidts',
        updatedAt: '2026-06-01T00:00:00.000Z',
      }),
      'utf-8'
    )

    expect(store.getActiveGeminiAccountName()).toBe('principal')
    expect(store.getGeminiCookies()?.secure1PSID).toBe('legacy-psid')
    expect(store.getGeminiCookies()?.secure1PSIDTS).toBe('legacy-psidts')
  })
})
