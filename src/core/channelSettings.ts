/**
 * Configuracao neutra de canais/conversas.
 *
 * WhatsApp usa platform=whatsapp e externalId=JID do grupo.
 * Discord usa platform=discord e externalId=channelId.
 */

import { and, eq } from 'drizzle-orm'

import type { Lang } from '../content/index.js'
import { db } from '../db/index.js'
import { channels, type Channel } from '../db/schema.js'
import type { ChatPlatform } from './commands.js'

export interface ChannelIdentity {
  platform: ChatPlatform
  externalId: string
}

export interface UpsertChannelInput extends ChannelIdentity {
  guildId?: string | null
  name?: string | null
  enabled?: boolean
  language?: Lang
  welcomeEnabled?: boolean
  updatedBy: string
}

export function getChannelSettings(
  platform: ChatPlatform,
  externalId: string
): Channel | undefined {
  return db
    .select()
    .from(channels)
    .where(
      and(eq(channels.platform, platform), eq(channels.externalId, externalId))
    )
    .get()
}

export function getChannelLanguage(
  platform: ChatPlatform,
  externalId: string
): Lang {
  return (getChannelSettings(platform, externalId)?.language ?? 'us') as Lang
}

export function upsertChannelSettings(input: UpsertChannelInput): void {
  const now = new Date()
  const updateSet: Partial<typeof channels.$inferInsert> = {
    updatedBy: input.updatedBy,
    updatedAt: now,
  }

  if (input.guildId !== undefined) updateSet.guildId = input.guildId
  if (input.name !== undefined) updateSet.name = input.name
  if (input.enabled !== undefined) updateSet.enabled = input.enabled
  if (input.language !== undefined) updateSet.language = input.language
  if (input.welcomeEnabled !== undefined)
    updateSet.welcomeEnabled = input.welcomeEnabled

  db.insert(channels)
    .values({
      platform: input.platform,
      externalId: input.externalId,
      guildId: input.guildId ?? null,
      name: input.name ?? null,
      enabled: input.enabled ?? false,
      language: input.language ?? 'us',
      welcomeEnabled: input.welcomeEnabled ?? false,
      updatedBy: input.updatedBy,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [channels.platform, channels.externalId],
      set: updateSet,
    })
    .run()
}

export function setChannelEnabled(
  input: UpsertChannelInput & { enabled: boolean }
): void {
  upsertChannelSettings(input)
}

export function setChannelLanguage(
  platform: ChatPlatform,
  externalId: string,
  language: Lang,
  updatedBy: string
): void {
  upsertChannelSettings({ platform, externalId, language, updatedBy })
}

export function setChannelWelcomeEnabled(
  platform: ChatPlatform,
  externalId: string,
  welcomeEnabled: boolean,
  updatedBy: string
): void {
  upsertChannelSettings({ platform, externalId, welcomeEnabled, updatedBy })
}

export function listEnabledChannels(): Channel[] {
  return db.select().from(channels).where(eq(channels.enabled, true)).all()
}
