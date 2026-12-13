/**
 * Estado global de ativacao das plataformas -- src/core/platformSettings.ts
 *
 * Persiste o estado (on/off) de cada plataforma (whatsapp, discord) na tabela settings.
 * Quando uma plataforma esta desativada, o bot so responde a donos e admins autorizados.
 */

import { eq } from 'drizzle-orm'

import { db } from '../db/index.js'
import { settings } from '../db/schema.js'
import type { ChatPlatform } from './commands.js'

const PLATFORM_KEY_MAP: Record<ChatPlatform, string> = {
  whatsapp: 'platform_whatsapp_enabled',
  discord: 'platform_discord_enabled',
}

/**
 * Retorna se a plataforma esta ativada globalmente.
 * O padrao e true (ativo) caso nenhuma linha tenha sido gravada ainda.
 */
export function isPlatformEnabled(platform: ChatPlatform): boolean {
  const key = PLATFORM_KEY_MAP[platform]
  const row = db.select().from(settings).where(eq(settings.key, key)).get()
  return row ? row.value === 'true' : true
}

/**
 * Atualiza o estado global da plataforma na tabela settings.
 */
export function setPlatformEnabled(
  platform: ChatPlatform,
  enabled: boolean,
  updatedBy: string
): void {
  const key = PLATFORM_KEY_MAP[platform]
  const now = new Date()

  db.insert(settings)
    .values({
      key,
      value: String(enabled),
      updatedBy,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: settings.key,
      set: {
        value: String(enabled),
        updatedBy,
        updatedAt: now,
      },
    })
    .run()
}
