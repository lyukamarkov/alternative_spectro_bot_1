/**
 * Utilitarios de artistas -- src/modules/artists/utils.ts
 */

import { eq, sql } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { artists } from '../../db/schema.js'

/**
 * Divide uma string de artistas nos separadores comuns.
 * Ex: "FNYX, QUISSAK"         -> ["FNYX", "QUISSAK"]
 * Ex: "DJ EVTN 7 & DJ BABAPIRO" -> ["DJ EVTN 7", "DJ BABAPIRO"]
 */
export function parseArtistNames(artistStr: string): string[] {
  return artistStr
    .split(/,|&|\band\b/i)
    .map((s) => s.trim())
    .filter(Boolean)
}

/**
 * Decrementa o contador de releases de cada artista numa string.
 * Nunca deixa o contador abaixo de 0.
 * Cria o artista com 0 se ele nao existir (caso raro).
 */
export function decrementArtistCounts(artistStr: string): void {
  const now = new Date()
  const names = parseArtistNames(artistStr)

  for (const name of names) {
    const row = db.select().from(artists).where(eq(artists.name, name)).get()
    if (!row) continue

    const newCount = Math.max(0, row.releasesCount - 1)
    db.update(artists)
      .set({ releasesCount: newCount, updatedAt: now })
      .where(eq(artists.name, name))
      .run()
  }
}
