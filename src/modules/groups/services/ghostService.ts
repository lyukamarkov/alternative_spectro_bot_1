/**
 * Servico de gerenciamento e limpeza de membros inativos (Ghosts)
 * src/modules/groups/services/ghostService.ts
 */

import { eq } from 'drizzle-orm'
import { env } from '../../../config/env.js'
import { db } from '../../../db/index.js'
import { ghostSettings, memberActivity } from '../../../db/schema.js'
import { isBotAdmin, isOwner, jidToPhone } from '../../../core/permissions.js'
import type { GroupMemberInfo, WaClient } from '../../../core/waClient.js'
import { isPollActiveMember } from '../data/pollActiveMembers.js'

export type GhostDays = 1 | 7 | 30

export interface GhostScanResult {
  groupJid: string
  enabled: boolean
  days: number
  totalMembers: number
  immuneCount: number
  activeCount: number
  ghostsCount: number
  graceCount: number
  ghosts: Array<{
    id: string
    phone?: string
    inactiveDays: number
    lastMessageAt?: Date
  }>
}

export interface GhostCleanResult {
  groupJid: string
  days: number
  scannedGhosts: number
  removedCount: number
  failedCount: number
  botNotAdmin?: boolean
}

export async function getGhostSettings(groupJid: string) {
  try {
    const rows = await db
      .select()
      .from(ghostSettings)
      .where(eq(ghostSettings.groupJid, groupJid))
      .limit(1)

    return rows[0] ?? null
  } catch {
    return null
  }
}

export async function setGhostSettings(
  groupJid: string,
  options: {
    enabled: boolean
    days?: GhostDays
    updatedBy: string
  }
) {
  const now = new Date()
  const days = options.days ?? 7

  const values = {
    groupJid,
    enabled: options.enabled,
    days,
    activatedAt: options.enabled ? now : null,
    updatedBy: options.updatedBy,
    updatedAt: now,
  }

  await db
    .insert(ghostSettings)
    .values({
      ...values,
      createdAt: now,
    })
    .onConflictDoUpdate({
      target: ghostSettings.groupJid,
      set: values,
    })
}

export async function isMemberImmune(
  member: GroupMemberInfo,
  waClient: WaClient,
  groupJid: string
): Promise<boolean> {
  // Administradores do grupo do WhatsApp sao imunes
  if (member.admin === 'admin' || member.admin === 'superadmin') {
    return true
  }

  const phone =
    (await waClient.resolvePhoneAsync(groupJid, member.id)) ||
    waClient.resolvePhone(member.id) ||
    (member.phoneNumber ? jidToPhone(member.phoneNumber) : '')

  // O proprio bot e imune
  if (
    env.BOT_PHONE &&
    (phone === env.BOT_PHONE || member.id.includes(env.BOT_PHONE))
  ) {
    return true
  }

  // Donos e admins do bot sao imunes
  if (phone && (isOwner(phone) || isBotAdmin(phone))) {
    return true
  }

  if (isOwner(member.id) || isBotAdmin(member.id)) {
    return true
  }

  return false
}

export async function scanGhosts(
  groupJid: string,
  waClient: WaClient,
  overrideDays?: GhostDays
): Promise<GhostScanResult> {
  const settings = await getGhostSettings(groupJid)
  const enabled = settings?.enabled ?? false
  const days = overrideDays ?? (settings?.days as GhostDays) ?? 7
  const daysMs = days * 24 * 60 * 60 * 1000
  const now = Date.now()

  const participants = await waClient.getGroupParticipants(groupJid)

  const activities = await db
    .select()
    .from(memberActivity)
    .where(eq(memberActivity.groupJid, groupJid))

  const activityMap = new Map<string, (typeof activities)[number]>()
  for (const act of activities) {
    activityMap.set(act.participantJid, act)
    if (act.phone) {
      activityMap.set(act.phone, act)
    }
  }

  let immuneCount = 0
  let activeCount = 0
  let graceCount = 0
  const ghosts: GhostScanResult['ghosts'] = []

  for (const p of participants) {
    const immune = await isMemberImmune(p, waClient, groupJid)
    if (immune) {
      immuneCount++
      continue
    }

    const phone =
      (await waClient.resolvePhoneAsync(groupJid, p.id)) ||
      waClient.resolvePhone(p.id) ||
      (p.phoneNumber ? jidToPhone(p.phoneNumber) : undefined)

    const cleanId = p.id.replace(/:.*@/, '@')
    const act =
      activityMap.get(cleanId) ??
      (p.lid ? activityMap.get(p.lid.replace(/:.*@/, '@')) : undefined) ??
      (phone ? activityMap.get(phone) : undefined)

    if (act?.lastMessageAt) {
      const inactiveMs = now - act.lastMessageAt.getTime()
      if (inactiveMs >= daysMs) {
        ghosts.push({
          id: p.id,
          phone,
          inactiveDays: Math.floor(inactiveMs / (24 * 60 * 60 * 1000)),
          lastMessageAt: act.lastMessageAt,
        })
      } else {
        activeCount++
      }
    } else {
      // Nunca mandou mensagem desde o inicio do rastreamento
      // Verifica periodo de carencia
      const activatedAtMs = settings?.activatedAt
        ? now - settings.activatedAt.getTime()
        : null
      const firstSeenAtMs = act?.firstSeenAt
        ? now - act.firstSeenAt.getTime()
        : null

      const isGrace =
        (activatedAtMs !== null && activatedAtMs < daysMs) ||
        (firstSeenAtMs !== null && firstSeenAtMs < daysMs)

      if (isGrace) {
        graceCount++
      } else {
        ghosts.push({
          id: p.id,
          phone,
          inactiveDays: days,
          lastMessageAt: undefined,
        })
      }
    }
  }

  return {
    groupJid,
    enabled,
    days,
    totalMembers: participants.length,
    immuneCount,
    activeCount,
    ghostsCount: ghosts.length,
    graceCount,
    ghosts,
  }
}

export async function cleanGhosts(
  groupJid: string,
  waClient: WaClient,
  overrideDays?: GhostDays
): Promise<GhostCleanResult> {
  const scan = await scanGhosts(groupJid, waClient, overrideDays)
  let removedCount = 0
  let failedCount = 0

  for (const ghost of scan.ghosts) {
    const res = await waClient.removeGroupParticipant(groupJid, {
      jid: ghost.id,
      phone: ghost.phone,
    })

    if (res.status === 'bot_not_admin') {
      return {
        groupJid,
        days: scan.days,
        scannedGhosts: scan.ghostsCount,
        removedCount,
        failedCount: scan.ghostsCount - removedCount,
        botNotAdmin: true,
      }
    }

    if (res.status === 'success') {
      removedCount++
    } else {
      failedCount++
    }

    // Atraso de jitter para evitar restricoes do WhatsApp (em dev/prod)
    if (process.env.NODE_ENV !== 'test') {
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }
  }

  const now = new Date()
  await db
    .update(ghostSettings)
    .set({
      lastRunAt: now,
      updatedAt: now,
    })
    .where(eq(ghostSettings.groupJid, groupJid))

  return {
    groupJid,
    days: scan.days,
    scannedGhosts: scan.ghostsCount,
    removedCount,
    failedCount,
  }
}

// ---------------------------------------------------------------------------
// Limpeza de Fantasmas Baseada na Enquete (Whitelist de Ativos)
// ---------------------------------------------------------------------------

export interface PollGhostScanResult {
  groupJid: string
  totalMembers: number
  immuneCount: number
  pollActiveCount: number
  ghostsCount: number
  ghosts: Array<{
    id: string
    phone?: string
  }>
}

export async function scanPollGhosts(
  groupJid: string,
  waClient: WaClient
): Promise<PollGhostScanResult> {
  const participants = await waClient.getGroupParticipants(groupJid)
  let immuneCount = 0
  let pollActiveCount = 0
  const ghosts: PollGhostScanResult['ghosts'] = []

  for (const p of participants) {
    const immune = await isMemberImmune(p, waClient, groupJid)
    if (immune) {
      immuneCount++
      continue
    }

    const phone =
      (await waClient.resolvePhoneAsync(groupJid, p.id)) ||
      waClient.resolvePhone(p.id) ||
      (p.phoneNumber ? jidToPhone(p.phoneNumber) : undefined)

    const isPollActive =
      isPollActiveMember(p.id) ||
      (phone ? isPollActiveMember(phone) : false) ||
      (p.lid ? isPollActiveMember(p.lid) : false)

    if (isPollActive) {
      pollActiveCount++
      continue
    }

    ghosts.push({
      id: p.id,
      phone,
    })
  }

  return {
    groupJid,
    totalMembers: participants.length,
    immuneCount,
    pollActiveCount,
    ghostsCount: ghosts.length,
    ghosts,
  }
}

export async function cleanPollGhosts(
  groupJid: string,
  waClient: WaClient
): Promise<{
  groupJid: string
  scannedGhosts: number
  removedCount: number
  failedCount: number
  botNotAdmin?: boolean
}> {
  const scan = await scanPollGhosts(groupJid, waClient)
  let removedCount = 0
  let failedCount = 0

  for (const ghost of scan.ghosts) {
    const res = await waClient.removeGroupParticipant(groupJid, {
      jid: ghost.id,
      phone: ghost.phone,
    })

    if (res.status === 'bot_not_admin') {
      return {
        groupJid,
        scannedGhosts: scan.ghostsCount,
        removedCount,
        failedCount: scan.ghostsCount - removedCount,
        botNotAdmin: true,
      }
    }

    if (res.status === 'success') {
      removedCount++
    } else {
      failedCount++
    }

    if (process.env.NODE_ENV !== 'test') {
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }
  }

  return {
    groupJid,
    scannedGhosts: scan.ghostsCount,
    removedCount,
    failedCount,
  }
}

