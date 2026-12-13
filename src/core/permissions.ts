/**
 * Verificacao de permissoes -- src/core/permissions.ts
 *
 * Esta e a unica porta de entrada para verificar se alguem e dono ou
 * admin do bot. WhatsApp usa telefone/JID; Discord usa user IDs e role IDs.
 */

import { env } from '../config/env.js'
import type { ChatPlatform } from './commands.js'

export interface PermissionIdentity {
  platform: ChatPlatform
  id: string
  roleIds?: string[]
}

// ---------------------------------------------------------------------------
// Normalizacao de JID
// ---------------------------------------------------------------------------

/**
 * Extrai o numero de telefone limpo de um JID do WhatsApp.
 *
 * Exemplos:
 *   "5524999999999:1@s.whatsapp.net" -> "5524999999999"
 *   "5524999999999@s.whatsapp.net"   -> "5524999999999"
 *   "184366382910@lid"               -> "" (LID nao tem telefone)
 *   ""                               -> ""
 */
export function jidToPhone(jid: string): string {
  if (!jid || jid.endsWith('@lid')) return ''
  return jid.split('@')[0]?.split(':')[0] ?? ''
}

// ---------------------------------------------------------------------------
// Verificacoes de permissao
// ---------------------------------------------------------------------------

export function isOwner(identity: string | PermissionIdentity): boolean {
  if (typeof identity === 'string') {
    const phone = jidToPhone(identity)
    if (!phone) return false
    return env.BOT_OWNERS.includes(phone)
  }

  if (identity.platform === 'whatsapp') {
    const phone = jidToPhone(identity.id)
    if (!phone) return false
    return env.BOT_OWNERS.includes(phone)
  }

  return env.DISCORD_OWNER_IDS.includes(identity.id)
}

export function isBotAdmin(identity: string | PermissionIdentity): boolean {
  if (isOwner(identity)) return true

  if (typeof identity === 'string') {
    const phone = jidToPhone(identity)
    if (!phone) return false
    return env.BOT_ADMINS.includes(phone)
  }

  if (identity.platform === 'whatsapp') {
    const phone = jidToPhone(identity.id)
    if (!phone) return false
    return env.BOT_ADMINS.includes(phone)
  }

  return (
    env.DISCORD_ADMIN_IDS.includes(identity.id) ||
    (identity.roleIds ?? []).some((roleId) =>
      env.DISCORD_ADMIN_ROLE_IDS.includes(roleId)
    )
  )
}
