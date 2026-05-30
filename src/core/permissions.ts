/**
 * Verificacao de permissoes — src/core/permissions.ts
 *
 * REGRA: esta e a UNICA porta de entrada para verificar se alguem e
 * dono ou admin do bot. Nenhum outro arquivo faz essa checagem diretamente.
 *
 * Logica de permissoes:
 *   Owner  (BOT_OWNERS no .env) — controle total: grupo on/off, gerenciar admins, etc.
 *   Admin  (BOT_ADMINS no .env) — atualizar conteudo: releases, regras, links, etc.
 *   Outros — apenas comandos publicos: !help, !releases, !rules, etc.
 *
 * Nota sobre JIDs no Baileys 7:
 *   O WhatsApp usa dois formatos de JID:
 *   - "5524999999999:1@s.whatsapp.net"  (formato classico, com numero de dispositivo)
 *   - "184366...@lid"                   (formato LID — anonimo, sem numero de telefone)
 *
 *   Para comparar com BOT_OWNERS/BOT_ADMINS (que sao numeros de telefone),
 *   precisamos extrair o numero do JID @s.whatsapp.net.
 *   JIDs @lid nao tem numero de telefone — retornam permissao negada por seguranca.
 */

import { env } from '../config/env.js'

// ---------------------------------------------------------------------------
// Normalizacao de JID
// ---------------------------------------------------------------------------

/**
 * Extrai o numero de telefone limpo de um JID do WhatsApp.
 *
 * Exemplos:
 *   "5524999999999:1@s.whatsapp.net" -> "5524999999999"
 *   "5524999999999@s.whatsapp.net"   -> "5524999999999"
 *   "184366382910@lid"               -> "" (LID nao tem telefone — nega permissao)
 *   ""                               -> ""
 */
export function jidToPhone(jid: string): string {
  if (!jid || jid.endsWith('@lid')) return ''
  // Remove o numero de dispositivo (:1) e o dominio (@s.whatsapp.net)
  return jid.split('@')[0]?.split(':')[0] ?? ''
}

// ---------------------------------------------------------------------------
// Verificacoes de permissao
// ---------------------------------------------------------------------------

/**
 * Retorna true se o JID pertence a um dono do bot.
 * Donos tem controle total — podem ativar/desativar grupos, gerenciar admins, etc.
 */
export function isOwner(jid: string): boolean {
  const phone = jidToPhone(jid)
  if (!phone) return false
  return env.BOT_OWNERS.includes(phone)
}

/**
 * Retorna true se o JID pertence a um admin do bot.
 * Donos tambem sao considerados admins (hierarquia inclusiva).
 */
export function isBotAdmin(jid: string): boolean {
  const phone = jidToPhone(jid)
  if (!phone) return false
  // Owners tem todos os privilégios de admin
  return env.BOT_ADMINS.includes(phone) || env.BOT_OWNERS.includes(phone)
}
