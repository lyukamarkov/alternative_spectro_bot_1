import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_ADMINS', '5511999991111')
  vi.stubEnv('BOT_PHONE', '5511999992222')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const {
    getGhostSettings,
    setGhostSettings,
    isMemberImmune,
    scanGhosts,
    cleanGhosts,
    scanPollGhosts,
    cleanPollGhosts,
  } = await import('./ghostService.js')
  const { recordMessageActivity, recordParticipantJoin } = await import(
    './activityTracker.js'
  )
  const { MockWaClient } = await import('../../../core/mockWaClient.js')
  const { logger } = await import('../../../core/logger.js')

  const mockClient = new MockWaClient({ logger })
  return {
    getGhostSettings,
    setGhostSettings,
    isMemberImmune,
    scanGhosts,
    cleanGhosts,
    scanPollGhosts,
    cleanPollGhosts,
    recordMessageActivity,
    recordParticipantJoin,
    mockClient,
  }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('ghostService', () => {
  it('identifies immune members correctly', async () => {
    const { isMemberImmune, mockClient } = await loadModules()
    const groupJid = '120363000000000000@g.us'

    // Group admin
    const groupAdmin = {
      id: '5511888880001@s.whatsapp.net',
      admin: 'admin' as const,
    }
    expect(await isMemberImmune(groupAdmin, mockClient, groupJid)).toBe(true)

    // Bot chip
    const botChip = {
      id: '5511999992222@s.whatsapp.net',
      admin: null,
    }
    expect(await isMemberImmune(botChip, mockClient, groupJid)).toBe(true)

    // Bot owner
    const botOwner = {
      id: '5511999990000@s.whatsapp.net',
      admin: null,
    }
    expect(await isMemberImmune(botOwner, mockClient, groupJid)).toBe(true)

    // Bot admin
    const botAdmin = {
      id: '5511999991111@s.whatsapp.net',
      admin: null,
    }
    expect(await isMemberImmune(botAdmin, mockClient, groupJid)).toBe(true)

    // Regular member
    const regular = {
      id: '5511777770001@s.whatsapp.net',
      admin: null,
    }
    expect(await isMemberImmune(regular, mockClient, groupJid)).toBe(false)
  })

  it('saves and retrieves ghost settings', async () => {
    const { getGhostSettings, setGhostSettings } = await loadModules()
    const groupJid = '120363000000000001@g.us'

    await setGhostSettings(groupJid, {
      enabled: true,
      days: 30,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    const settings = await getGhostSettings(groupJid)
    expect(settings).not.toBeNull()
    expect(settings?.enabled).toBe(true)
    expect(settings?.days).toBe(30)
    expect(settings?.updatedBy).toBe('5511999990000@s.whatsapp.net')

    // Turn off
    await setGhostSettings(groupJid, {
      enabled: false,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    const updated = await getGhostSettings(groupJid)
    expect(updated?.enabled).toBe(false)
  })

  it('scans ghosts respecting message activity and grace periods', async () => {
    const {
      setGhostSettings,
      scanGhosts,
      recordMessageActivity,
      recordParticipantJoin,
      mockClient,
    } = await loadModules()

    const groupJid = '120363000000000002@g.us'

    // Mock participants in group
    mockClient.mockParticipants = [
      { id: '5511999992222@s.whatsapp.net', admin: 'admin' }, // bot (immune)
      { id: '5511777770001@s.whatsapp.net', admin: null }, // active member
      { id: '5511777770002@s.whatsapp.net', admin: null }, // ghost member
      { id: '5511777770003@s.whatsapp.net', admin: null }, // grace period (joined recently)
    ]

    // Set settings enabled 10 days ago (so group activation grace period has expired)
    await setGhostSettings(groupJid, {
      enabled: true,
      days: 7,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    // Active member sent a message 2 days ago
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    await recordMessageActivity(
      groupJid,
      '5511777770001@s.whatsapp.net',
      twoDaysAgo
    )

    // Ghost member sent a message 15 days ago
    const fifteenDaysAgo = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
    await recordMessageActivity(
      groupJid,
      '5511777770002@s.whatsapp.net',
      fifteenDaysAgo
    )

    // Grace member joined 1 day ago and hasn't spoken yet
    await recordParticipantJoin(groupJid, '5511777770003@s.whatsapp.net')

    const scan = await scanGhosts(groupJid, mockClient)

    expect(scan.totalMembers).toBe(4)
    expect(scan.immuneCount).toBe(1)
    expect(scan.activeCount).toBe(1)
    expect(scan.graceCount).toBe(1)
    expect(scan.ghostsCount).toBe(1)
    expect(scan.ghosts[0]?.id).toBe('5511777770002@s.whatsapp.net')
  })

  it('cleans ghosts by removing them from WhatsApp group', async () => {
    const { setGhostSettings, cleanGhosts, recordMessageActivity, mockClient } =
      await loadModules()

    const groupJid = '120363000000000003@g.us'
    mockClient.mockParticipants = [
      { id: '5511999992222@s.whatsapp.net', admin: 'admin' },
      { id: '5511777770002@s.whatsapp.net', admin: null },
    ]

    await setGhostSettings(groupJid, {
      enabled: true,
      days: 7,
      updatedBy: '5511999990000@s.whatsapp.net',
    })

    // Ghost member sent a message 10 days ago
    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
    await recordMessageActivity(
      groupJid,
      '5511777770002@s.whatsapp.net',
      tenDaysAgo
    )

    const cleanResult = await cleanGhosts(groupJid, mockClient)
    expect(cleanResult.scannedGhosts).toBe(1)
    expect(cleanResult.removedCount).toBe(1)
    expect(cleanResult.failedCount).toBe(0)
    expect(cleanResult.botNotAdmin).toBeUndefined()
  })

  it('scans poll ghosts distinguishing active voters and non-voters', async () => {
    const { scanPollGhosts, mockClient } = await loadModules()
    const groupJid = '120363000000000004@g.us'

    mockClient.mockParticipants = [
      // Admin (immune)
      { id: '5511999990000@s.whatsapp.net', admin: 'admin' },
      // Poll active member: Dokuko (+55 19 97100-6278)
      { id: '5519971006278@s.whatsapp.net', admin: null },
      // Poll active member: Teste (+55 65 9903-9894)
      { id: '556599039894@s.whatsapp.net', admin: null },
      // Non-voter / ghost member
      { id: '5511999998888@s.whatsapp.net', admin: null },
    ]

    const scan = await scanPollGhosts(groupJid, mockClient)
    expect(scan.totalMembers).toBe(4)
    expect(scan.immuneCount).toBe(1)
    expect(scan.pollActiveCount).toBe(2)
    expect(scan.ghostsCount).toBe(1)
    expect(scan.ghosts[0]?.id).toBe('5511999998888@s.whatsapp.net')
  })

  it('cleans poll ghosts by removing non-voters', async () => {
    const { cleanPollGhosts, mockClient } = await loadModules()
    const groupJid = '120363000000000005@g.us'

    mockClient.mockParticipants = [
      { id: '5511999990000@s.whatsapp.net', admin: 'admin' },
      { id: '5519971006278@s.whatsapp.net', admin: null },
      { id: '5511999998888@s.whatsapp.net', admin: null },
    ]

    const result = await cleanPollGhosts(groupJid, mockClient)
    expect(result.scannedGhosts).toBe(1)
    expect(result.removedCount).toBe(1)
    expect(result.failedCount).toBe(0)
  })
})

