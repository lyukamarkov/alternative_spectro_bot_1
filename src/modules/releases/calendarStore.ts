/** Estado canônico e configuração da publicação do calendário. */

import { eq } from 'drizzle-orm'

import { db } from '../../db/index.js'
import { artists, releases, settings } from '../../db/schema.js'
import { parseArtistNames } from '../artists/utils.js'
import type { CalendarReleaseInput } from './calendarParser.js'

const CALENDAR_GUILD_KEY = 'releases_calendar_guild_id'
const CALENDAR_CHANNEL_KEY = 'releases_calendar_channel_id'
const CALENDAR_MESSAGE_IDS_KEY = 'releases_calendar_message_ids'

export interface ReleaseCalendarTarget {
  guildId: string
  channelId: string
  messageIds: string[]
}

export function getReleaseCalendarTarget(): ReleaseCalendarTarget | null {
  const guildId = getSetting(CALENDAR_GUILD_KEY)
  const channelId = getSetting(CALENDAR_CHANNEL_KEY)
  if (!guildId || !channelId) return null

  return {
    guildId,
    channelId,
    messageIds: parseMessageIds(getSetting(CALENDAR_MESSAGE_IDS_KEY)),
  }
}

export function isReleaseCalendarConfigured(): boolean {
  return getReleaseCalendarTarget() !== null
}

export function setReleaseCalendarTarget(
  guildId: string,
  channelId: string,
  updatedBy: string
): void {
  setSetting(CALENDAR_GUILD_KEY, guildId, updatedBy)
  setSetting(CALENDAR_CHANNEL_KEY, channelId, updatedBy)
  setSetting(CALENDAR_MESSAGE_IDS_KEY, '[]', updatedBy)
}

export function setReleaseCalendarMessageIds(
  messageIds: string[],
  updatedBy: string
): void {
  setSetting(CALENDAR_MESSAGE_IDS_KEY, JSON.stringify(messageIds), updatedBy)
}

/** Substitui a agenda completa e reconcilia o ranking de artistas. */
export function replaceCalendarReleases(
  calendarReleases: CalendarReleaseInput[],
  updatedBy: string
): void {
  const now = new Date()
  const counts = new Map<string, number>()

  for (const release of calendarReleases) {
    for (const name of parseArtistNames(release.artist)) {
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
  }

  db.transaction((tx) => {
    tx.delete(releases).run()
    tx.insert(releases)
      .values(
        calendarReleases.map((release) => ({
          ...release,
          createdAt: now,
          updatedAt: now,
        }))
      )
      .run()

    const existingArtists = tx.select().from(artists).all()
    const known = new Set(existingArtists.map((artist) => artist.name))

    for (const artist of existingArtists) {
      tx.update(artists)
        .set({ releasesCount: counts.get(artist.name) ?? 0, updatedAt: now })
        .where(eq(artists.id, artist.id))
        .run()
    }

    for (const [name, releasesCount] of counts) {
      if (known.has(name)) continue
      tx.insert(artists)
        .values({ name, releasesCount, createdAt: now, updatedAt: now })
        .run()
    }
  })

  // Mantém o responsável pela última operação no estado persistente.
  setSetting('releases_calendar_updated_by', updatedBy, updatedBy)
}

function getSetting(key: string): string | undefined {
  return db.select().from(settings).where(eq(settings.key, key)).get()?.value
}

function setSetting(key: string, value: string, updatedBy: string): void {
  const now = new Date()
  db.insert(settings)
    .values({ key, value, updatedBy, createdAt: now, updatedAt: now })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value, updatedBy, updatedAt: now },
    })
    .run()
}

function parseMessageIds(value: string | undefined): string[] {
  if (!value) return []
  try {
    const parsed: unknown = JSON.parse(value)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is string => typeof id === 'string')
  } catch {
    return []
  }
}
