import { eq } from 'drizzle-orm'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { CommandContext } from '../../../core/commands.js'

async function loadReleaseTestModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5500000000000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const [{ db }, { artists, releases }, { handleDelRelease }] =
    await Promise.all([
      import('../../../db/index.js'),
      import('../../../db/schema.js'),
      import('./delRelease.js'),
    ])

  return { artists, db, handleDelRelease, releases }
}

function makeContext(args: string[], replies: string[]): CommandContext {
  return {
    args,
    command: 'delrelease',
    conversationId: '120363000000000000@g.us',
    groupJid: '120363000000000000@g.us',
    isBotAdmin: true,
    isOwner: false,
    lang: 'us',
    platform: 'whatsapp',
    reply: (text: string) => {
      replies.push(text)
    },
    senderId: '5500000000000@s.whatsapp.net',
    senderJid: '5500000000000@s.whatsapp.net',
    text: `!delrelease ${args.join(' ')}`,
  }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('handleDelRelease', () => {
  it('decrements artist counts when deleting a release by id', async () => {
    const { artists, db, handleDelRelease, releases } =
      await loadReleaseTestModules()
    const now = new Date()
    const replies: string[] = []

    db.insert(artists)
      .values({
        createdAt: now,
        name: 'FNYX',
        releasesCount: 3,
        updatedAt: now,
      })
      .run()

    const release = db
      .insert(releases)
      .values({
        artist: 'FNYX',
        createdAt: now,
        date: '2026-06-15',
        title: 'Hypersonic Funk',
        updatedAt: now,
      })
      .returning({ id: releases.id })
      .get()

    handleDelRelease(makeContext([String(release.id)], replies))

    const artist = db
      .select()
      .from(artists)
      .where(eq(artists.name, 'FNYX'))
      .get()

    expect(artist?.releasesCount).toBe(2)
    expect(replies[0]).toContain('Release deleted')
  })
})
