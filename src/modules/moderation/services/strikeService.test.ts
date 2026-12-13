import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadModules() {
  vi.resetModules()
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('NODE_ENV', 'test')

  const { recordStrike, getStrikes, clearStrikes } = await import(
    './strikeService.js'
  )
  return { recordStrike, getStrikes, clearStrikes }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('strikeService', () => {
  it('records consecutive strikes and triggers punishment threshold', async () => {
    const { recordStrike, getStrikes } = await loadModules()
    const platform = 'whatsapp'
    const conversationId = '120363000000000000@g.us'
    const userId = '5511999998888@s.whatsapp.net'

    // 1st strike
    const s1 = await recordStrike(platform, conversationId, userId, 3)
    expect(s1.strikes).toBe(1)
    expect(s1.shouldPunish).toBe(false)
    expect(await getStrikes(platform, conversationId, userId)).toBe(1)

    // 2nd strike
    const s2 = await recordStrike(platform, conversationId, userId, 3)
    expect(s2.strikes).toBe(2)
    expect(s2.shouldPunish).toBe(false)

    // 3rd strike -> punish!
    const s3 = await recordStrike(platform, conversationId, userId, 3)
    expect(s3.strikes).toBe(3)
    expect(s3.shouldPunish).toBe(true)
  })

  it('clears strikes when requested', async () => {
    const { recordStrike, getStrikes, clearStrikes } = await loadModules()
    const platform = 'discord'
    const conversationId = '123456789'
    const userId = '987654321'

    await recordStrike(platform, conversationId, userId, 3)
    await recordStrike(platform, conversationId, userId, 3)
    expect(await getStrikes(platform, conversationId, userId)).toBe(2)

    const cleared = await clearStrikes(platform, conversationId, userId)
    expect(cleared).toBe(true)
    expect(await getStrikes(platform, conversationId, userId)).toBe(0)
  })
})
