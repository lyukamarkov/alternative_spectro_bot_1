import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadCalendarStoreModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5500000000000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const [{ db }, { artists, releases }, store] = await Promise.all([
    import('../../db/index.js'),
    import('../../db/schema.js'),
    import('./calendarStore.js'),
  ])

  return { artists, db, releases, store }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('release calendar store', () => {
  it('replaces the full agenda and reconciles artist release counts', async () => {
    const { artists, db, releases, store } = await loadCalendarStoreModules()
    const now = new Date()

    db.insert(releases)
      .values({
        date: '2026-06-01',
        title: 'Old release',
        artist: 'Old Artist',
        createdAt: now,
        updatedAt: now,
      })
      .run()

    store.replaceCalendarReleases(
      [
        { date: '2026-07-02', title: 'Dark for Me', artist: 'Kiesky' },
        {
          date: '2026-07-03',
          title: 'Montagem Succession',
          artist: 'Kiesky, FNYX',
        },
      ],
      'owner-1'
    )

    expect(db.select().from(releases).all()).toMatchObject([
      { date: '2026-07-02', title: 'Dark for Me', artist: 'Kiesky' },
      {
        date: '2026-07-03',
        title: 'Montagem Succession',
        artist: 'Kiesky, FNYX',
      },
    ])
    expect(db.select().from(artists).all()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Kiesky', releasesCount: 2 }),
        expect.objectContaining({ name: 'FNYX', releasesCount: 1 }),
      ])
    )
  })

  it('persists the Discord target and managed message identifiers', async () => {
    const { store } = await loadCalendarStoreModules()

    store.setReleaseCalendarTarget('guild-1', 'channel-1', 'owner-1')
    store.setReleaseCalendarMessageIds(['message-1', 'message-2'], 'owner-1')

    expect(store.getReleaseCalendarTarget()).toEqual({
      guildId: 'guild-1',
      channelId: 'channel-1',
      messageIds: ['message-1', 'message-2'],
    })
  })
})
