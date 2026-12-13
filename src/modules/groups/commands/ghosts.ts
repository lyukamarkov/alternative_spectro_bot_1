/**
 * Comando ghosts -- src/modules/groups/commands/ghosts.ts
 *
 * Gerencia a limpeza automatica ou manual de membros inativos (fantasmas) em grupos do WhatsApp.
 * Disponivel exclusivamente para administradores e donos do bot no WhatsApp.
 *
 * Subcomandos:
 *   !ghosts on <1d|7d|30d> - Ativa a limpeza automatica com a janela escolhida
 *   !ghosts off            - Desativa a limpeza automatica no grupo
 *   !ghosts scan           - Faz a varredura e exibe a contagem de inativos sem remover
 *   !ghosts clean          - Remove os membros inativos imediatamente
 *   !ghosts status         - Exibe o status atual da configuracao e contagem de membros
 */

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext, CommandHandler } from '../../../core/commands.js'
import type { WaClient } from '../../../core/waClient.js'
import { POLL_ACTIVE_MEMBERS } from '../data/pollActiveMembers.js'
import {
  cleanGhosts,
  cleanPollGhosts,
  getGhostSettings,
  scanGhosts,
  scanPollGhosts,
  setGhostSettings,
  type GhostDays,
} from '../services/ghostService.js'
import { resetMemberActivity } from '../services/activityTracker.js'

export function createGhostsCommand(waClient: WaClient | null): CommandHandler {
  return async (ctx: CommandContext) => {
    const fb = CONTENT[ctx.lang].feedback

    // 1. Validacao de plataforma e tipo de conversa
    if (ctx.platform !== 'whatsapp') {
      ctx.reply(
        formatOperationalTextForPlatform(fb.ghostsWhatsAppOnly, ctx.platform)
      )
      return
    }

    if (!ctx.groupJid.endsWith('@g.us')) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.ghostsGroupOnly, ctx.platform)
      )
      return
    }

    // 2. Permissao: apenas administradores e donos do bot
    if (!ctx.isBotAdmin) {
      ctx.reply(formatOperationalTextForPlatform(fb.adminOnly, ctx.platform))
      return
    }

    if (!waClient) {
      ctx.reply(
        formatOperationalTextForPlatform(fb.ghostsWhatsAppOnly, ctx.platform)
      )
      return
    }

    const sub = ctx.args[0]?.toLowerCase()

    switch (sub) {
      case 'on': {
        const option = ctx.args[1]?.toLowerCase()
        if (option !== '1d' && option !== '7d' && option !== '30d') {
          ctx.reply(
            formatOperationalTextForPlatform(fb.ghostsInvalidDays, ctx.platform)
          )
          return
        }

        const days: GhostDays = option === '1d' ? 1 : option === '7d' ? 7 : 30
        await setGhostSettings(ctx.groupJid, {
          enabled: true,
          days,
          updatedBy: ctx.senderId,
        })

        const msg = fb.ghostsEnabled.replace('{{days}}', String(days))
        ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
        return
      }

      case 'off': {
        await setGhostSettings(ctx.groupJid, {
          enabled: false,
          updatedBy: ctx.senderId,
        })
        ctx.reply(
          formatOperationalTextForPlatform(fb.ghostsDisabled, ctx.platform)
        )
        return
      }

      case 'scan':
      case 'list': {
        const scan = await scanGhosts(ctx.groupJid, waClient)
        if (scan.ghostsCount === 0) {
          const msg = fb.ghostsNoneFound.replace('{{days}}', String(scan.days))
          ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
          return
        }

        const msg = fb.ghostsScanResult
          .replace('{{count}}', String(scan.ghostsCount))
          .replace('{{days}}', String(scan.days))
        ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
        return
      }

      case 'clean':
      case 'prune': {
        const scan = await scanGhosts(ctx.groupJid, waClient)
        if (scan.ghostsCount === 0) {
          const msg = fb.ghostsNoneFound.replace('{{days}}', String(scan.days))
          ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
          return
        }

        const cleanResult = await cleanGhosts(ctx.groupJid, waClient)
        if (cleanResult.botNotAdmin) {
          ctx.reply(
            formatOperationalTextForPlatform(fb.ghostsBotNotAdmin, ctx.platform)
          )
          return
        }

        const failedStr =
          cleanResult.failedCount > 0
            ? `(${cleanResult.failedCount} ${
                ctx.lang === 'br'
                  ? 'falhas'
                  : ctx.lang === 'es'
                    ? 'fallidos'
                    : 'failed'
              })`
            : ''

        const msg = fb.ghostsCleanResult
          .replace('{{removed}}', String(cleanResult.removedCount))
          .replace('{{failed}}', failedStr)
          .trim()

        ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
        return
      }

      case 'status': {
        const settings = await getGhostSettings(ctx.groupJid)
        const scan = await scanGhosts(ctx.groupJid, waClient)
        const statusStr = settings?.enabled ? 'ON' : 'OFF'
        const thresholdStr = `${scan.days}d (${scan.days} ${
          ctx.lang === 'br' ? 'dias' : ctx.lang === 'es' ? 'días' : 'days'
        })`

        const msg = fb.ghostsStatus
          .replace('{{status}}', statusStr)
          .replace('{{threshold}}', thresholdStr)
          .replace('{{total}}', String(scan.totalMembers))
          .replace('{{ghosts}}', String(scan.ghostsCount))
          .replace('{{grace}}', String(scan.graceCount))
          .replace('{{immune}}', String(scan.immuneCount))

        ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
        return
      }

      case 'poll':
      case 'enquete': {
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
            cleanResult.failedCount > 0
              ? `(${cleanResult.failedCount} ${
                  ctx.lang === 'br'
                    ? 'falhas'
                    : ctx.lang === 'es'
                      ? 'fallidos'
                      : 'failed'
                })`
              : ''

          const msg =
            `*Limpeza da Enquete Concluída*\n` +
            `Removidos *${cleanResult.removedCount}* membro(s) inativo(s). ${failedStr}`.trim()

          ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
          return
        }

        if (action === 'active' || action === 'whitelist') {
          const listStr = POLL_ACTIVE_MEMBERS.map(
            (m, i) => `${i + 1}. *${m.name}* (${m.rawPhone})`
          ).join('\n')

          const msg =
            `*Membros Ativos Salvos da Enquete (${POLL_ACTIVE_MEMBERS.length} registrados)*\n\n` +
            `${listStr}`

          ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
          return
        }

        // Padrao: scan / list
        const scan = await scanPollGhosts(ctx.groupJid, waClient)
        if (scan.ghostsCount === 0) {
          const msg =
            `*Varredura da Enquete - Ruz Records*\n` +
            `Nenhum membro inativo encontrado! Todos os ${scan.totalMembers} membros são administradores ou responderam à enquete.`
          ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
          return
        }

        const msg =
          `*Varredura da Enquete - Ruz Records*\n\n` +
          `• Total de membros: *${scan.totalMembers}*\n` +
          `• Imunes (Admins/Donos): *${scan.immuneCount}*\n` +
          `• Ativos da enquete protegidos: *${scan.pollActiveCount}*\n` +
          `• Inativos identificados (para remoção): *${scan.ghostsCount}*\n\n` +
          `🧹 Para remover os *${scan.ghostsCount}* membros inativos agora, envie:\n` +
          `*!ghosts poll clean* (ou *!ban ghosts clean*)`

        ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
        return
      }

      case 'reset': {
        const deleted = await resetMemberActivity(ctx.groupJid)
        const msg =
          ctx.lang === 'br'
            ? `*Histórico de Atividade Resetado*\n` +
              `Foram apagados *${deleted}* registros de atividade deste grupo no banco de dados.`
            : ctx.lang === 'es'
              ? `*Historial de Actividad Restablecido*\n` +
                `Se eliminaron *${deleted}* registros de actividad de este grupo.`
              : `*Activity History Reset*\n` +
                `Deleted *${deleted}* activity records for this group.`

        ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
        return
      }

      default: {
        ctx.reply(
          formatOperationalTextForPlatform(fb.ghostsUsage, ctx.platform)
        )
        return
      }
    }
  }
}
