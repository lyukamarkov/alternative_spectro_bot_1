/**
 * Configuracoes de Moderacao Anti-Palavrao por Conversa/Canal
 * src/modules/moderation/services/profanitySettings.ts
 */

import { and, eq } from 'drizzle-orm'
import { db } from '../../../db/index.js'
import { profanitySettings, type ProfanitySetting } from '../../../db/schema.js'

export async function getProfanitySettings(
  platform: 'whatsapp' | 'discord',
  conversationId: string
): Promise<ProfanitySetting | null> {
  try {
    const rows = await db
      .select()
      .from(profanitySettings)
      .where(
        and(
          eq(profanitySettings.platform, platform),
          eq(profanitySettings.conversationId, conversationId)
        )
      )
      .limit(1)

    return rows[0] ?? null
  } catch {
    return null
  }
}

export interface SetProfanityOptions {
  enabled: boolean
  action?: 'delete_and_warn' | 'delete_only'
  maxStrikes?: number
  punishment?: 'kick' | 'timeout' | 'warn_only'
  updatedBy: string
}

export async function setProfanitySettings(
  platform: 'whatsapp' | 'discord',
  conversationId: string,
  options: SetProfanityOptions
): Promise<void> {
  const now = new Date()
  const values = {
    platform,
    conversationId,
    enabled: options.enabled,
    action: options.action ?? 'delete_and_warn',
    maxStrikes: options.maxStrikes ?? 3,
    punishment: options.punishment ?? 'kick',
    updatedBy: options.updatedBy,
    updatedAt: now,
  }

  await db
    .insert(profanitySettings)
    .values({
      ...values,
      createdAt: now,
    })
    .onConflictDoUpdate({
      target: [profanitySettings.platform, profanitySettings.conversationId],
      set: values,
    })
}
