/**
 * Handler de entrada de participantes -- src/modules/groups/events/participantUpdate.ts
 *
 * Chamado pelo BaileysClient sempre que alguem entra em um grupo.
 * Envia mensagem automatica de boas-vindas se welcomeEnabled = true.
 *
 * Quando alguem sai, nao acontece nada (comportamento silencioso por decisao).
 */

import { CONTENT, type Lang } from '../../../content/index.js'
import { getChannelSettings } from '../../../core/channelSettings.js'
import { isPlatformEnabled } from '../../../core/platformSettings.js'
import type { ParticipantUpdate, WaClient } from '../../../core/waClient.js'
import { jidToPhone } from '../../../core/permissions.js'
import {
  recordParticipantJoin,
  recordParticipantLeave,
} from '../services/activityTracker.js'

export async function handleParticipantUpdate(
  update: ParticipantUpdate,
  client: WaClient
): Promise<void> {
  const { groupJid, participants, action } = update

  // Rastreamento de presenca no grupo
  if (action === 'add') {
    for (const p of participants) {
      void recordParticipantJoin(groupJid, p)
    }
  } else if (action === 'remove' || action === 'leave') {
    for (const p of participants) {
      void recordParticipantLeave(groupJid, p)
    }
  }

  // Apenas entradas de novos membros continuam para boas-vindas
  if (action !== 'add') return

  // WhatsApp desativado globalmente
  if (!isPlatformEnabled('whatsapp')) return

  // Consulta o grupo no banco
  const groupRow = getChannelSettings('whatsapp', groupJid)

  // Grupo nao registrado, bot desativado ou feature desativada
  if (!groupRow?.enabled || !groupRow.welcomeEnabled) return

  const lang = (groupRow.language ?? 'us') as Lang
  const template = CONTENT[lang].feedback.welcomeMsg

  for (const participantJid of participants) {
    await sendWelcome(client, groupJid, participantJid, template)
  }
}

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

async function sendWelcome(
  client: WaClient,
  groupJid: string,
  participantJid: string,
  template: string
): Promise<void> {
  // Extrai o telefone do JID
  // participantJid ja vem como phoneNumber (@s.whatsapp.net) quando disponivel
  // gracas ao mapeamento no BaileysClient
  let phone = jidToPhone(participantJid)
  let mentionJid = participantJid

  // Fallback: JID ainda esta em @lid -- tenta resolver via API do Baileys
  if (!phone && participantJid.endsWith('@lid')) {
    phone = await client.resolvePhoneAsync(groupJid, participantJid)
    if (phone) {
      mentionJid = `${phone}@s.whatsapp.net`
    }
  }

  if (phone) {
    // Mencao normal -- @numero no texto + JID no array de mencoes
    const text = template.replace('{{mention}}', phone)
    await client.sendMentionText(groupJid, text, [mentionJid])
  } else {
    // Nao foi possivel resolver o JID -- mensagem generica sem mencao
    const text = template
      .replace(', @{{mention}}', '')
      .replace('@{{mention}}', '')
    await client.sendText(groupJid, text)
  }
}
