import { and, eq } from 'drizzle-orm'

import type { Lang } from './index.js'
import type { DynamicContentKey } from './keys.js'
import { db } from '../db/index.js'
import {
  contentItems,
  contentSources,
  type ContentSource,
} from '../db/schema.js'

export interface UpsertContentSourceInput {
  key: DynamicContentKey
  language: Lang
  guildId: string
  channelId: string
  messageId: string
  updatedBy: string
}

export interface UpsertContentItemInput {
  key: DynamicContentKey
  language: Lang
  text: string
  discordText?: string | null
  sourceGuildId?: string | null
  sourceChannelId?: string | null
  sourceMessageId?: string | null
  updatedBy: string
}

export function getContentItem(key: DynamicContentKey, language: Lang) {
  return db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.key, key), eq(contentItems.language, language)))
    .get()
}

export function upsertContentItem(input: UpsertContentItemInput): void {
  const now = new Date()

  db.insert(contentItems)
    .values({
      key: input.key,
      language: input.language,
      text: input.text,
      discordText: input.discordText ?? null,
      sourcePlatform: input.sourceMessageId ? 'discord' : 'manual',
      sourceGuildId: input.sourceGuildId ?? null,
      sourceChannelId: input.sourceChannelId ?? null,
      sourceMessageId: input.sourceMessageId ?? null,
      updatedBy: input.updatedBy,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [contentItems.key, contentItems.language],
      set: {
        text: input.text,
        discordText: input.discordText ?? null,
        sourcePlatform: input.sourceMessageId ? 'discord' : 'manual',
        sourceGuildId: input.sourceGuildId ?? null,
        sourceChannelId: input.sourceChannelId ?? null,
        sourceMessageId: input.sourceMessageId ?? null,
        updatedBy: input.updatedBy,
        updatedAt: now,
      },
    })
    .run()
}

export function upsertContentSource(input: UpsertContentSourceInput): void {
  const now = new Date()

  db.insert(contentSources)
    .values({
      key: input.key,
      language: input.language,
      guildId: input.guildId,
      channelId: input.channelId,
      messageId: input.messageId,
      enabled: true,
      updatedBy: input.updatedBy,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [contentSources.key, contentSources.language],
      set: {
        guildId: input.guildId,
        channelId: input.channelId,
        messageId: input.messageId,
        enabled: true,
        updatedBy: input.updatedBy,
        updatedAt: now,
      },
    })
    .run()
}

export function getContentSource(
  key: DynamicContentKey,
  language: Lang
): ContentSource | undefined {
  return db
    .select()
    .from(contentSources)
    .where(
      and(eq(contentSources.key, key), eq(contentSources.language, language))
    )
    .get()
}

export function listContentSources(): ContentSource[] {
  return db.select().from(contentSources).all()
}

export function listEnabledContentSources(): ContentSource[] {
  return db
    .select()
    .from(contentSources)
    .where(eq(contentSources.enabled, true))
    .all()
}

export function findContentSourceByDiscordMessage(
  guildId: string,
  channelId: string,
  messageId: string
): ContentSource | undefined {
  return db
    .select()
    .from(contentSources)
    .where(
      and(
        eq(contentSources.guildId, guildId),
        eq(contentSources.channelId, channelId),
        eq(contentSources.messageId, messageId),
        eq(contentSources.enabled, true)
      )
    )
    .get()
}

export function markContentSourceSynced(source: ContentSource): void {
  const now = new Date()

  db.update(contentSources)
    .set({ lastSyncedAt: now, updatedAt: now })
    .where(eq(contentSources.id, source.id))
    .run()
}

export function disableContentSource(
  key: DynamicContentKey,
  language: Lang
): boolean {
  const existing = getContentSource(key, language)
  if (!existing) return false

  db.update(contentSources)
    .set({ enabled: false, updatedAt: new Date() })
    .where(eq(contentSources.id, existing.id))
    .run()

  return true
}
