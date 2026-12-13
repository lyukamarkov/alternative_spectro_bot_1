/**
 * Seed automatico de promo items -- src/db/seedPromo.ts
 *
 * Roda uma unica vez na inicializacao quando a tabela promo_items estiver vazia.
 * Popula os 8 links oficiais da Ruz Records.
 */

import { db } from './index.js'
import { promoItems } from './schema.js'

const PROMO_LABELS = [
  'spotify_playlist',
  'spotify_label',
  'youtube_ruz',
  'instagram',
  'tiktok_ruz',
  'phonklist_youtube',
  'phonklist_tiktok',
  'telegram',
]

export function seedPromoIfEmpty(): void {
  const existing = db.select().from(promoItems).all()
  if (existing.length > 0) return

  const now = new Date()
  for (const label of PROMO_LABELS) {
    db.insert(promoItems)
      .values({
        label,
        active: true,
        cycleSent: false,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing()
      .run()
  }
}
