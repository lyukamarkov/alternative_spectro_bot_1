/**
 * Servico de rastreamento de atividade de membros -- src/modules/groups/services/activityTracker.ts
 *
 * Registra quando participantes enviam mensagens nos grupos do WhatsApp.
 * Utilizado pelo motor de deteccao de membros inativos (Ghosts).
 */

import { and, eq, sql } from 'drizzle-orm'
import { db } from '../../../db/index.js'
import { memberActivity } from '../../../db/schema.js'

export async function recordMessageActivity(
  groupJid: string,
  participantJid: string,
  timestamp: Date = new Date(),
  phone?: string
): Promise<void> {
  if (!groupJid || !groupJid.endsWith('@g.us') || !participantJid) return

  const cleanParticipant = participantJid.replace(/:.*@/, '@')
  const now = new Date()

  try {
    await db
      .insert(memberActivity)
      .values({
        groupJid,
        participantJid: cleanParticipant,
        phone: phone ?? null,
        firstSeenAt: timestamp,
        lastMessageAt: timestamp,
        messagesCount: 1,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [memberActivity.groupJid, memberActivity.participantJid],
        set: {
          lastMessageAt: timestamp,
          messagesCount: sql`${memberActivity.messagesCount} + 1`,
          phone: phone ? phone : sql`${memberActivity.phone}`,
          updatedAt: now,
        },
      })
  } catch {
    // Falha silenciosa para nao interromper o fluxo de mensagens
  }
}

export async function recordParticipantJoin(
  groupJid: string,
  participantJid: string,
  timestamp: Date = new Date(),
  phone?: string
): Promise<void> {
  if (!groupJid || !groupJid.endsWith('@g.us') || !participantJid) return

  const cleanParticipant = participantJid.replace(/:.*@/, '@')
  const now = new Date()

  try {
    await db
      .insert(memberActivity)
      .values({
        groupJid,
        participantJid: cleanParticipant,
        phone: phone ?? null,
        firstSeenAt: timestamp,
        lastMessageAt: null,
        messagesCount: 0,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing({
        target: [memberActivity.groupJid, memberActivity.participantJid],
      })
  } catch {
    // Ignora erros concorrentes
  }
}

export async function recordParticipantLeave(
  groupJid: string,
  participantJid: string
): Promise<void> {
  if (!groupJid || !participantJid) return

  const cleanParticipant = participantJid.replace(/:.*@/, '@')

  try {
    await db
      .delete(memberActivity)
      .where(
        and(
          eq(memberActivity.groupJid, groupJid),
          eq(memberActivity.participantJid, cleanParticipant)
        )
      )
  } catch {
    // Ignora
  }
}

export async function resetMemberActivity(groupJid?: string): Promise<number> {
  try {
    if (groupJid) {
      const res = db
        .delete(memberActivity)
        .where(eq(memberActivity.groupJid, groupJid))
        .run()
      return res.changes
    } else {
      const res = db.delete(memberActivity).run()
      return res.changes
    }
  } catch {
    return 0
  }
}

