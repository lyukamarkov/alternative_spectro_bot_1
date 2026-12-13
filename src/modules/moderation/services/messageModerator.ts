/**
 * Interceptor de Moderacao de Mensagens Multi-Canal
 * src/modules/moderation/services/messageModerator.ts
 *
 * Avalia mensagens recebidas em tempo real no WhatsApp e Discord.
 * Se contiverem termos ofensivos, executa remocao imediata, registro de strikes
 * e alertas/punicoes gradativas.
 */

import type { Message } from 'discord.js'
import type { Logger } from 'pino'

import { CONTENT, type Lang } from '../../../content/index.js'
import { getChannelSettings } from '../../../core/channelSettings.js'
import { isBotAdmin, isOwner, jidToPhone } from '../../../core/permissions.js'
import type { IncomingMessage, WaClient } from '../../../core/waClient.js'
import { checkProfanity } from './profanityEngine.js'
import { getProfanitySettings } from './profanitySettings.js'
import { recordStrike } from './strikeService.js'

/**
 * Modera mensagens recebidas no WhatsApp
 * Retorna true se a mensagem violou as regras e foi interceptada/removida.
 */
export async function moderateWhatsAppMessage(
  msg: IncomingMessage,
  waClient: WaClient,
  logger: Logger
): Promise<boolean> {
  if (!msg.key || !msg.message) return false
  if (msg.key.fromMe) return false

  const groupJid = msg.key.remoteJid ?? ''
  if (!groupJid.endsWith('@g.us')) return false

  const senderJid = msg.key.participant ?? ''
  if (!senderJid) return false

  const text =
    msg.message.conversation ??
    msg.message.extendedTextMessage?.text ??
    msg.message.imageMessage?.caption ??
    msg.message.videoMessage?.caption ??
    ''

  if (!text || !text.trim()) return false

  // 1. Verifica permissao / imunidade
  const phone =
    (await waClient.resolvePhoneAsync(groupJid, senderJid)) ||
    waClient.resolvePhone(senderJid) ||
    jidToPhone(senderJid)

  if (phone && (isOwner(phone) || isBotAdmin(phone))) {
    return false
  }

  if (isOwner(senderJid) || isBotAdmin(senderJid)) {
    return false
  }

  // 2. Verifica se a moderacao esta ativa no grupo
  const settings = await getProfanitySettings('whatsapp', groupJid)
  if (!settings || !settings.enabled) {
    return false
  }

  // 3. Inspeciona o texto
  const check = checkProfanity(text)
  if (!check.isProfane) {
    return false
  }

  logger.warn(
    { groupJid, senderJid, word: check.matchedWord },
    'Mensagem com termo ofensivo detectada no WhatsApp -- iniciando moderacao'
  )

  // 4. Executa a remocao imediata
  try {
    await waClient.deleteMessage(groupJid, msg.key)
  } catch (err) {
    logger.error({ err, groupJid }, 'Falha ao deletar mensagem ofensiva no WhatsApp')
  }

  // 5. Registra o strike
  const userKey = phone || senderJid
  const strikeResult = await recordStrike(
    'whatsapp',
    groupJid,
    userKey,
    settings.maxStrikes
  )

  // 6. Obtem idioma do grupo e mensagens
  const channel = getChannelSettings('whatsapp', groupJid)
  const lang = (channel?.language ?? 'us') as Lang
  const fb = CONTENT[lang].feedback

  const displayTarget = phone ? `@${phone}` : `@${senderJid.split('@')[0]}`

  const warnText = fb.profanityWarning
    .replace('{{target}}', displayTarget)
    .replace('{{strike}}', String(strikeResult.strikes))
    .replace('{{max}}', String(strikeResult.maxStrikes))

  await waClient.sendMentionText(groupJid, warnText, [senderJid], true)

  // 7. Se atingiu o limite de strikes e punicao estiver ativada
  if (strikeResult.shouldPunish && settings.punishment === 'kick') {
    logger.warn(
      { groupJid, senderJid, strikes: strikeResult.strikes },
      'Limite de advertencias atingido no WhatsApp -- expulsando membro'
    )
    const kickRes = await waClient.removeGroupParticipant(groupJid, {
      jid: senderJid,
      phone,
    })

    if (kickRes.status === 'success') {
      const punishedText = fb.profanityPunished
        .replace('{{target}}', displayTarget)
        .replace('{{max}}', String(strikeResult.maxStrikes))
      await waClient.sendMentionText(groupJid, punishedText, [senderJid], true)
    }
  }

  return true
}

/**
 * Modera mensagens recebidas no Discord
 * Retorna true se a mensagem violou as regras e foi interceptada/removida.
 */
export async function moderateDiscordMessage(
  message: Message,
  logger: Logger
): Promise<boolean> {
  if (!message.inGuild()) return false
  if (message.author.bot) return false

  const text = message.content ?? ''
  if (!text || !text.trim()) return false

  // 1. Imunidade
  const authorId = message.author.id
  if (isOwner(authorId) || isBotAdmin(authorId)) {
    return false
  }

  // 2. Verifica se a moderacao esta ativa no canal ou servidor
  const settings =
    (await getProfanitySettings('discord', message.channelId)) ||
    (await getProfanitySettings('discord', message.guildId))

  if (!settings || !settings.enabled) {
    return false
  }

  // 3. Inspeciona o texto
  const check = checkProfanity(text)
  if (!check.isProfane) {
    return false
  }

  logger.warn(
    { channelId: message.channelId, authorId, word: check.matchedWord },
    'Mensagem com termo ofensivo detectada no Discord -- iniciando moderacao'
  )

  // 4. Executa a remocao imediata
  try {
    await message.delete()
  } catch (err) {
    logger.error(
      { err, channelId: message.channelId },
      'Falha ao deletar mensagem ofensiva no Discord'
    )
  }

  // 5. Registra o strike
  const strikeResult = await recordStrike(
    'discord',
    message.channelId,
    authorId,
    settings.maxStrikes
  )

  // 6. Obtem idioma e envia alerta
  const channel = getChannelSettings('discord', message.channelId)
  const lang = (channel?.language ?? 'us') as Lang
  const fb = CONTENT[lang].feedback

  const displayTarget = `<@${authorId}>`

  const warnText = fb.profanityWarning
    .replace('{{target}}', displayTarget)
    .replace('{{strike}}', String(strikeResult.strikes))
    .replace('{{max}}', String(strikeResult.maxStrikes))

  try {
    await message.channel.send({
      content: warnText,
      allowedMentions: { users: [authorId] },
    })
  } catch (err) {
    logger.error(
      { err, channelId: message.channelId },
      'Falha ao enviar aviso de moderacao no Discord'
    )
  }

  // 7. Se atingiu o limite de strikes (aplica timeout de 1h)
  if (strikeResult.shouldPunish) {
    try {
      if (message.member?.moderatable) {
        await message.member.timeout(
          60 * 60 * 1000,
          'Excesso de palavras de baixo calao (3 advertencias)'
        )
      }
      const punishedText = fb.profanityPunished
        .replace('{{target}}', displayTarget)
        .replace('{{max}}', String(strikeResult.maxStrikes))

      await message.channel.send({
        content: punishedText,
        allowedMentions: { users: [authorId] },
      })
    } catch (err) {
      logger.error(
        { err, channelId: message.channelId, authorId },
        'Falha ao punir membro com timeout no Discord'
      )
    }
  }

  return true
}
