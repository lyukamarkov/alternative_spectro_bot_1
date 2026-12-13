/**
 * Servico de Advertencias / Strikes de Moderacao
 * src/modules/moderation/services/strikeService.ts
 *
 * Registra e gerencia avisos por membro em um grupo/canal.
 * Reseta automaticamente se o usuario ficar 24h sem novas infracoes.
 */

import { and, eq } from 'drizzle-orm'
import { db } from '../../../db/index.js'
import { profanityStrikes } from '../../../db/schema.js'

const STRIKE_EXPIRATION_MS = 24 * 60 * 60 * 1000 // 24 horas

export interface StrikeResult {
  strikes: number
  maxStrikes: number
  shouldPunish: boolean
}

/**
 * Registra um novo strike para o membro
 */
export async function recordStrike(
  platform: 'whatsapp' | 'discord',
  conversationId: string,
  userId: string,
  maxStrikes = 3
): Promise<StrikeResult> {
  const now = new Date()

  try {
    const existing = await db
      .select()
      .from(profanityStrikes)
      .where(
        and(
          eq(profanityStrikes.platform, platform),
          eq(profanityStrikes.conversationId, conversationId),
          eq(profanityStrikes.userId, userId)
        )
      )
      .limit(1)

    const row = existing[0]

    let nextCount = 1

    if (row) {
      const timeSinceLast = now.getTime() - row.lastStrikeAt.getTime()
      if (timeSinceLast < STRIKE_EXPIRATION_MS) {
        nextCount = row.strikesCount + 1
      }

      await db
        .update(profanityStrikes)
        .set({
          strikesCount: nextCount,
          lastStrikeAt: now,
          updatedAt: now,
        })
        .where(eq(profanityStrikes.id, row.id))
    } else {
      await db.insert(profanityStrikes).values({
        platform,
        conversationId,
        userId,
        strikesCount: 1,
        lastStrikeAt: now,
        createdAt: now,
        updatedAt: now,
      })
    }

    return {
      strikes: nextCount,
      maxStrikes,
      shouldPunish: nextCount >= maxStrikes,
    }
  } catch {
    return {
      strikes: 1,
      maxStrikes,
      shouldPunish: false,
    }
  }
}

/**
 * Consulta a contagem de strikes atual de um membro
 */
export async function getStrikes(
  platform: 'whatsapp' | 'discord',
  conversationId: string,
  userId: string
): Promise<number> {
  try {
    const existing = await db
      .select()
      .from(profanityStrikes)
      .where(
        and(
          eq(profanityStrikes.platform, platform),
          eq(profanityStrikes.conversationId, conversationId),
          eq(profanityStrikes.userId, userId)
        )
      )
      .limit(1)

    const row = existing[0]
    if (!row) return 0

    const now = Date.now()
    if (now - row.lastStrikeAt.getTime() > STRIKE_EXPIRATION_MS) {
      return 0
    }

    return row.strikesCount
  } catch {
    return 0
  }
}

/**
 * Zera/limpa os strikes de um membro
 */
export async function clearStrikes(
  platform: 'whatsapp' | 'discord',
  conversationId: string,
  userId: string
): Promise<boolean> {
  try {
    await db
      .delete(profanityStrikes)
      .where(
        and(
          eq(profanityStrikes.platform, platform),
          eq(profanityStrikes.conversationId, conversationId),
          eq(profanityStrikes.userId, userId)
        )
      )
    return true
  } catch {
    return false
  }
}
