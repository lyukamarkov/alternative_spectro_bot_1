import { and, eq } from 'drizzle-orm'

import { db } from '../../db/index.js'
import { mentionAliases, type MentionAlias } from '../../db/schema.js'

export type MentionAliasKind = 'user' | 'role' | 'channel'

export interface UpsertMentionAliasInput {
  kind: MentionAliasKind
  alias: string
  targetId: string
  updatedBy: string
}

export function normalizeMentionAlias(alias: string): string {
  return alias.trim().replace(/^[@#]/, '').replace(/\s+/g, ' ').toLowerCase()
}

export function listMentionAliases(): MentionAlias[] {
  return db.select().from(mentionAliases).all()
}

export function upsertMentionAlias(input: UpsertMentionAliasInput): void {
  const now = new Date()
  const normalizedAlias = normalizeMentionAlias(input.alias)

  db.insert(mentionAliases)
    .values({
      kind: input.kind,
      alias: input.alias.trim().replace(/^[@#]/, ''),
      normalizedAlias,
      targetId: input.targetId,
      updatedBy: input.updatedBy,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [mentionAliases.kind, mentionAliases.normalizedAlias],
      set: {
        alias: input.alias.trim().replace(/^[@#]/, ''),
        targetId: input.targetId,
        updatedBy: input.updatedBy,
        updatedAt: now,
      },
    })
    .run()
}

export function deleteMentionAlias(
  kind: MentionAliasKind,
  alias: string
): boolean {
  const normalizedAlias = normalizeMentionAlias(alias)
  const existing = db
    .select()
    .from(mentionAliases)
    .where(
      and(
        eq(mentionAliases.kind, kind),
        eq(mentionAliases.normalizedAlias, normalizedAlias)
      )
    )
    .get()

  if (!existing) return false

  db.delete(mentionAliases).where(eq(mentionAliases.id, existing.id)).run()
  return true
}

export function renderMentionAliasesForDiscord(text: string): string {
  const aliases = listMentionAliases()
  if (aliases.length === 0) return text

  let rendered = text

  for (const alias of aliases) {
    rendered = replaceAlias(rendered, alias)
  }

  return rendered
}

function replaceAlias(text: string, alias: MentionAlias): string {
  const sigil = alias.kind === 'channel' ? '#' : '@'
  const mention = toDiscordMention(alias)
  const escapedAlias = escapeRegExp(alias.alias)
  const pattern = new RegExp(
    `(^|[^<\\w])${escapeRegExp(sigil)}${escapedAlias}\\b`,
    'giu'
  )

  return text.replace(
    pattern,
    (_match, prefix: string) => `${prefix}${mention}`
  )
}

function toDiscordMention(alias: MentionAlias): string {
  if (alias.kind === 'channel') return `<#${alias.targetId}>`
  if (alias.kind === 'role') return `<@&${alias.targetId}>`
  return `<@${alias.targetId}>`
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
