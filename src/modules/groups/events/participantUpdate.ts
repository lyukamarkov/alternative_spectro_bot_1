/**
 * Handler de entrada de participantes -- src/modules/groups/events/participantUpdate.ts
 *
 * Chamado pelo BaileysClient sempre que alguem entra em um grupo.
 * Envia mensagem automatica de boas-vindas se welcomeEnabled = true.
 *
 * Quando alguem sai, nao acontece nada (comportamento silencioso por decisao).
 */

import { eq } from 'drizzle-orm'

import { CONTENT, type Lang } from '../../../content/index.js'
import type { ParticipantUpdate, WaClient } from '../../../core/waClient.js'
import { jidToPhone } from '../../../core/permissions.js'
import { db } from '../../../db/index.js'
import { groups } from '../../../db/schema.js'

export async function handleParticipantUpdate(
  update: ParticipantUpdate,
  client: WaClient
): Promise<void> {
  const { groupJid, participants, action } = update

  // Apenas entradas de novos membros
  if (action !== 'add') return

  // Consulta o grupo no banco
  const groupRow = db.select().from(groups).where(eq(groups.jid, groupJid)).get()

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
    client.sendMentionText(groupJid, text, [mentionJid])
  } else {
    // Nao foi possivel resolver o JID -- mensagem generica sem mencao
    const text = template
      .replace(', @{{mention}}', '')
      .replace('@{{mention}}', '')
    client.sendText(groupJid, text)
  }
}
