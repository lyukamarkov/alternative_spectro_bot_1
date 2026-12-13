/**
 * Comando ban -- src/modules/groups/commands/ban.ts
 *
 * Remove/bane um participante de um grupo do WhatsApp.
 * Disponivel exclusivamente para administradores e donos do bot no WhatsApp.
 *
 * Uso:
 *   <prefix>ban @usuario
 *   <prefix>ban +5511912345678
 */

import { env } from '../../../config/env.js'
import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext, CommandHandler } from '../../../core/commands.js'
import { isBotAdmin, isOwner, jidToPhone } from '../../../core/permissions.js'
import type { WaClient } from '../../../core/waClient.js'
import { cleanPollGhosts, scanPollGhosts } from '../services/ghostService.js'

export function createBanCommand(waClient: WaClient | null): CommandHandler {
  return async (ctx: CommandContext) => {
    const fb = CONTENT[ctx.lang].feedback

    // 1. Validacao de plataforma e tipo de conversa
    if (ctx.platform !== 'whatsapp') {
      ctx.reply(formatOperationalTextForPlatform(fb.banWhatsAppOnly, ctx.platform))
      return
    }

    if (!ctx.groupJid.endsWith('@g.us')) {
      ctx.reply(formatOperationalTextForPlatform(fb.banGroupOnly, ctx.platform))
      return
    }

    // 2. Permissao do autor: somente admins e donos
    if (!ctx.isBotAdmin) {
      ctx.reply(formatOperationalTextForPlatform(fb.adminOnly, ctx.platform))
      return
    }

    if (!waClient) {
      ctx.reply(formatOperationalTextForPlatform(fb.banError, ctx.platform))
      return
    }

    // Suporte especial para banimento em lote de inativos da enquete (!ban ghosts / !ban ghosts clean)
    const firstArg = ctx.args[0]?.toLowerCase()
    if (firstArg === 'ghosts' || firstArg === 'fantasmas') {
      const action = ctx.args[1]?.toLowerCase()
      if (action === 'clean' || action === 'prune') {
        const cleanResult = await cleanPollGhosts(ctx.groupJid, waClient)
        if (cleanResult.botNotAdmin) {
          ctx.reply(
            formatOperationalTextForPlatform(fb.ghostsBotNotAdmin, ctx.platform)
          )
          return
        }

        const failedStr =
          cleanResult.failedCount > 0 ? `(${cleanResult.failedCount} falhas)` : ''

        const msg =
          `*Limpeza da Enquete Concluída*\n` +
          `Removidos *${cleanResult.removedCount}* membro(s) inativo(s). ${failedStr}`.trim()

        ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
        return
      }

      const scan = await scanPollGhosts(ctx.groupJid, waClient)
      if (scan.ghostsCount === 0) {
        ctx.reply(
          `*Varredura da Enquete - Ruz Records*\n` +
          `Nenhum membro inativo encontrado! Todos os ${scan.totalMembers} membros são administradores ou responderam à enquete.`
        )
        return
      }

      const msg =
        `*Varredura da Enquete - Ruz Records*\n\n` +
        `• Total de membros: *${scan.totalMembers}*\n` +
        `• Imunes (Admins/Donos): *${scan.immuneCount}*\n` +
        `• Ativos da enquete protegidos: *${scan.pollActiveCount}*\n` +
        `• Inativos identificados (para remoção): *${scan.ghostsCount}*\n\n` +
        `🧹 Para remover os *${scan.ghostsCount}* membros inativos agora, envie:\n` +
        `*!ban ghosts clean* (ou *!ghosts poll clean*)`

      ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
      return
    }

    // 3. Extracao do alvo (por mencao, por telefone digitado ou por resposta/quote)
    let targetJid: string | undefined
    let targetPhone: string | undefined

    const firstMention = ctx.mentions?.[0]
    if (firstMention) {
      targetJid = firstMention
      const resolved =
        (await waClient.resolvePhoneAsync(ctx.groupJid, firstMention)) ||
        waClient.resolvePhone(firstMention) ||
        jidToPhone(firstMention)
      if (resolved) targetPhone = resolved
    } else if (ctx.args.length > 0) {
      const rawArg = ctx.args[0]!
      const digitsOnly = rawArg.replace(/\D/g, '')

      if (digitsOnly.length >= 8) {
        targetPhone = digitsOnly
      }
    } else if (ctx.quotedSenderId) {
      const quoted = ctx.quotedSenderId
      targetJid = quoted
      const resolved =
        (await waClient.resolvePhoneAsync(ctx.groupJid, quoted)) ||
        waClient.resolvePhone(quoted) ||
        jidToPhone(quoted)
      if (resolved) targetPhone = resolved
    }

    if (!targetJid && !targetPhone) {
      ctx.reply(formatOperationalTextForPlatform(fb.banUsage, ctx.platform))
      return
    }

    // 4. Protecoes de seguranca
    const senderPhone =
      (await waClient.resolvePhoneAsync(ctx.groupJid, ctx.senderId)) ||
      waClient.resolvePhone(ctx.senderId) ||
      jidToPhone(ctx.senderId)

    // Auto-banimento
    if (
      (targetJid && targetJid === ctx.senderId) ||
      (targetPhone && senderPhone && targetPhone === senderPhone)
    ) {
      ctx.reply(formatOperationalTextForPlatform(fb.banSelf, ctx.platform))
      return
    }

    // Proteger o proprio bot
    if (
      (env.BOT_PHONE && targetPhone && targetPhone === env.BOT_PHONE) ||
      (env.BOT_PHONE && targetJid && targetJid.includes(env.BOT_PHONE))
    ) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.banTargetIsBotOrOwner, ctx.platform)
      )
      return
    }

    // Proteger donos e admins do bot
    if (
      (targetPhone && (isOwner(targetPhone) || isBotAdmin(targetPhone))) ||
      (targetJid && (isOwner(targetJid) || isBotAdmin(targetJid)))
    ) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.banTargetIsBotOrOwner, ctx.platform)
      )
      return
    }

    // 5. Execucao da remocao no WhatsApp
    const result = await waClient.removeGroupParticipant(ctx.groupJid, {
      jid: targetJid,
      phone: targetPhone,
    })

    switch (result.status) {
      case 'bot_not_admin':
        ctx.reply(
          formatOperationalTextForPlatform(fb.banBotNotAdmin, ctx.platform)
        )
        return

      case 'not_in_group':
        ctx.reply(
          formatOperationalTextForPlatform(fb.banTargetNotFound, ctx.platform)
        )
        return

      case 'target_is_admin':
        ctx.reply(
          formatOperationalTextForPlatform(fb.banTargetIsAdmin, ctx.platform)
        )
        return

      case 'success': {
        const display = result.targetPhone
          ? `+${result.targetPhone}`
          : targetPhone
            ? `+${targetPhone}`
            : targetJid
              ? `@${jidToPhone(targetJid) || targetJid.split('@')[0]}`
              : 'usuario'

        const msg = fb.banSuccess.replace('{{target}}', display)
        ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
        return
      }

      case 'error':
      default:
        ctx.reply(formatOperationalTextForPlatform(fb.banError, ctx.platform))
        return
    }
  }
}
