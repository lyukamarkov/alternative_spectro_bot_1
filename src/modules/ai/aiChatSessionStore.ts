/**
 * Repositorio de sessoes isoladas por chat -- src/modules/ai/aiChatSessionStore.ts
 *
 * Persiste o mapeamento (platform, conversationId, accountName) -> ponteiros
 * externos (cid/rid/rcid) do Gemini Web no SQLite.
 * Garante 1 memoria isolada por chat, bloqueio individual e expiracao por TTL.
 */

import { and, desc, eq, isNotNull, lt, ne, or, gt } from 'drizzle-orm'

import type { ChatPlatform } from '../../core/commands.js'
import { db } from '../../db/index.js'
import { aiChatSessions, type AiChatSession } from '../../db/schema.js'

export type AiChatType = 'group' | 'dm' | 'channel'

export const BLOCK_POLICY_ACCOUNT = '__policy__'

export interface UpsertAiChatSessionParams {
  platform: ChatPlatform
  conversationId: string
  chatType: AiChatType
  accountName: string
  externalCid: string | null
  externalRid: string | null
  externalRcid: string | null
  incrementMessages?: boolean
  now?: Date
}

export function getAiChatSession(
  platform: ChatPlatform,
  conversationId: string,
  accountName: string
): AiChatSession | null {
  const row = db
    .select()
    .from(aiChatSessions)
    .where(
      and(
        eq(aiChatSessions.platform, platform),
        eq(aiChatSessions.conversationId, conversationId),
        eq(aiChatSessions.accountName, accountName)
      )
    )
    .get()

  return row ?? null
}

export function upsertAiChatSession(
  params: UpsertAiChatSessionParams
): AiChatSession {
  const now = params.now ?? new Date()
  const existing = getAiChatSession(
    params.platform,
    params.conversationId,
    params.accountName
  )
  const blocked = isAiChatBlocked(params.platform, params.conversationId)
  const increment = params.incrementMessages !== false ? 1 : 0

  if (existing) {
    db.update(aiChatSessions)
      .set({
        chatType: params.chatType,
        externalCid: params.externalCid,
        externalRid: params.externalRid,
        externalRcid: params.externalRcid,
        messagesCount: existing.messagesCount + increment,
        blocked,
        lastMessageAt: now,
        updatedAt: now,
      })
      .where(eq(aiChatSessions.id, existing.id))
      .run()

    return getAiChatSession(
      params.platform,
      params.conversationId,
      params.accountName
    )!
  }

  db.insert(aiChatSessions)
    .values({
      platform: params.platform,
      conversationId: params.conversationId,
      chatType: params.chatType,
      accountName: params.accountName,
      externalCid: params.externalCid,
      externalRid: params.externalRid,
      externalRcid: params.externalRcid,
      messagesCount: increment,
      blocked,
      lastMessageAt: now,
      createdAt: now,
      updatedAt: now,
    })
    .run()

  return getAiChatSession(
    params.platform,
    params.conversationId,
    params.accountName
  )!
}

export function clearAiChatSessionMemory(
  platform: ChatPlatform,
  conversationId: string,
  accountName?: string
): Array<{ accountName: string; externalCid: string }> {
  const conditions = [
    eq(aiChatSessions.platform, platform),
    eq(aiChatSessions.conversationId, conversationId),
    ne(aiChatSessions.accountName, BLOCK_POLICY_ACCOUNT),
  ]
  if (accountName) {
    conditions.push(eq(aiChatSessions.accountName, accountName))
  }

  const rows = db
    .select()
    .from(aiChatSessions)
    .where(and(...conditions))
    .all()

  const clearedRemote: Array<{ accountName: string; externalCid: string }> = []
  const now = new Date()

  for (const row of rows) {
    if (row.externalCid) {
      clearedRemote.push({
        accountName: row.accountName,
        externalCid: row.externalCid,
      })
    }

    db.update(aiChatSessions)
      .set({
        externalCid: null,
        externalRid: null,
        externalRcid: null,
        messagesCount: 0,
        updatedAt: now,
      })
      .where(eq(aiChatSessions.id, row.id))
      .run()
  }

  return clearedRemote
}

export function isAiChatBlocked(
  platform: ChatPlatform,
  conversationId: string
): boolean {
  const rows = db
    .select({ blocked: aiChatSessions.blocked })
    .from(aiChatSessions)
    .where(
      and(
        eq(aiChatSessions.platform, platform),
        eq(aiChatSessions.conversationId, conversationId)
      )
    )
    .all()

  return rows.some((row) => row.blocked)
}

export function setAiChatBlocked(
  platform: ChatPlatform,
  conversationId: string,
  blocked: boolean,
  chatType: AiChatType = 'dm'
): void {
  const now = new Date()

  db.update(aiChatSessions)
    .set({
      blocked,
      updatedAt: now,
    })
    .where(
      and(
        eq(aiChatSessions.platform, platform),
        eq(aiChatSessions.conversationId, conversationId)
      )
    )
    .run()

  const policyRow = getAiChatSession(
    platform,
    conversationId,
    BLOCK_POLICY_ACCOUNT
  )

  if (policyRow) {
    db.update(aiChatSessions)
      .set({
        blocked,
        chatType,
        updatedAt: now,
      })
      .where(eq(aiChatSessions.id, policyRow.id))
      .run()
    return
  }

  if (!blocked) return

  db.insert(aiChatSessions)
    .values({
      platform,
      conversationId,
      chatType,
      accountName: BLOCK_POLICY_ACCOUNT,
      externalCid: null,
      externalRid: null,
      externalRcid: null,
      messagesCount: 0,
      blocked: true,
      lastMessageAt: now,
      createdAt: now,
      updatedAt: now,
    })
    .run()
}

export function listAiChatSessions(limit = 20): AiChatSession[] {
  return db
    .select()
    .from(aiChatSessions)
    .where(
      or(
        gt(aiChatSessions.messagesCount, 0),
        isNotNull(aiChatSessions.externalCid),
        eq(aiChatSessions.blocked, true)
      )
    )
    .orderBy(desc(aiChatSessions.lastMessageAt))
    .limit(limit)
    .all()
}

export function findExpiredAiChatSessions(
  ttlDays: number,
  now = new Date()
): AiChatSession[] {
  const cutoff = new Date(now.getTime() - ttlDays * 24 * 60 * 60 * 1000)

  return db
    .select()
    .from(aiChatSessions)
    .where(
      and(
        ne(aiChatSessions.accountName, BLOCK_POLICY_ACCOUNT),
        isNotNull(aiChatSessions.externalCid),
        lt(aiChatSessions.lastMessageAt, cutoff)
      )
    )
    .all()
}

export function expireAiChatSessionRow(id: number): void {
  const row = db
    .select()
    .from(aiChatSessions)
    .where(eq(aiChatSessions.id, id))
    .get()

  if (!row) return

  if (row.blocked) {
    db.update(aiChatSessions)
      .set({
        externalCid: null,
        externalRid: null,
        externalRcid: null,
        messagesCount: 0,
        updatedAt: new Date(),
      })
      .where(eq(aiChatSessions.id, id))
      .run()
    return
  }

  db.delete(aiChatSessions).where(eq(aiChatSessions.id, id)).run()
}
