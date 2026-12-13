/**
 * Comando outreach -- src/modules/outreach/commands/divulgar.ts
 *
 * Gerencia campanhas de divulgacao por DDD e suas configuracoes em runtime.
 * Comando canonico em ingles (`!outreach`), com aliases em portugues (`!divulgar`).
 * Exclusivo para donos do bot e exclusivo para WhatsApp.
 */

import { env } from '../../../config/env.js'
import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import { formatDddList } from '../services/brDdds.js'
import {
  getOutreachConfig,
  type OutreachMode,
  setOutreachCheckDelayRange,
  setOutreachCount,
  setOutreachDelayRange,
  setOutreachDigitRange,
  setOutreachMaxAttempts,
  setOutreachMode,
} from '../services/outreachSettings.js'
import type { OutreachService } from '../services/outreachService.js'

export interface ExtractedOutreachInput {
  ddd: string
  message: string
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function formatModeLabel(mode: OutreachMode): string {
  return mode === 'validos' ? 'valid' : 'attempts'
}

/**
 * Extrai DDD e mensagem diretamente do texto bruto preservando `\n`,
 * links, emojis e formatacao WhatsApp (*negrito*, _italico_).
 */
export function extractOutreachCampaignInput(
  rawText: string,
  prefix = env.BOT_PREFIX
): ExtractedOutreachInput | null {
  const escapedPrefix = escapeRegExp(prefix)
  const regex = new RegExp(
    `^\\s*${escapedPrefix}(?:outreach|divulgar|divulgacao|divulgação)(?:(\\d{2})|\\s+(\\d{2}))(?:\\s+([\\s\\S]+))?\\s*$`,
    'i'
  )

  const match = regex.exec(rawText)
  if (!match) return null

  const ddd = match[1] ?? match[2] ?? ''
  if (!ddd) return null

  return {
    ddd,
    message: (match[3] ?? '').trim(),
  }
}

function parseStrictInt(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value.trim())) return null
  const parsed = Number.parseInt(value, 10)
  return Number.isSafeInteger(parsed) ? parsed : null
}

function formatDurationSec(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return min > 0 ? `${min}m ${sec}s` : `${sec}s`
}

function formatStatusReply(outreachService: OutreachService): string {
  const { config, activeCampaign, totals } = outreachService.getStatus()
  const p = env.BOT_PREFIX

  const lines = [
    '*Outreach by DDD — Status*',
    '',
    '*Configuração atual:*',
    `• Modo (\`mode\`): \`${formatModeLabel(config.mode)}\``,
    `• Quantidade (\`count\`): \`${config.count}\``,
    `• Máx. tentativas (\`max\`): \`${config.maxAttempts}\``,
    `• Delay de envio (\`delay\`): \`${config.delayMinSec}s\` a \`${config.delayMaxSec}s\``,
    `• Delay de checagem (\`checkdelay\`): \`${config.checkDelayMinSec}s\` a \`${config.checkDelayMaxSec}s\``,
    `• Faixa pós-9 (\`range\`): \`${config.digitRange}\``,
    '',
    '*Histórico acumulado (banco):*',
    `• Total processado: ${totals.total}`,
    `• Válidos enviados: ${totals.validSent}`,
    `• Inválidos descartados: ${totals.invalid}`,
    `• Falhas de envio: ${totals.sendFailed}`,
  ]

  if (activeCampaign) {
    lines.push(
      '',
      `*Campanha ativa agora (#${activeCampaign.campaignId} — DDD ${activeCampaign.ddd}):*`,
      `• Enviados/Meta: ${activeCampaign.sentCount}/${activeCampaign.targetCount}`,
      `• Verificados/Máx: ${activeCampaign.attemptsCount}/${activeCampaign.maxAttempts}`,
      `• Inválidos: ${activeCampaign.invalidCount} | Falhas: ${activeCampaign.failedCount}`,
      `• Tempo decorrido: ${formatDurationSec(activeCampaign.elapsedMs)}`
    )
  } else {
    lines.push('', '_Nenhuma campanha em andamento no momento._')
  }

  lines.push(
    '',
    `Use \`${p}outreach help\` para ver todos os subcomandos.`
  )

  return lines.join('\n')
}

function formatHelpReply(): string {
  const p = env.BOT_PREFIX
  return [
    '*Comandos de Divulgação por DDD (`outreach`)*',
    '',
    `• \`${p}outreach <ddd> <mensagem>\` — Inicia campanha (ou \`${p}outreach61 <msg>\`)`,
    `• \`${p}outreach status\` — Mostra configuração, banco e progresso ativo`,
    `• \`${p}outreach stop\` — Interrompe a campanha em andamento`,
    `• \`${p}outreach count <n>\` — Altera meta de números (1–500)`,
    `• \`${p}outreach mode <valid|attempts>\` — Alterna entre meta de válidos ou tentativas fixas`,
    `• \`${p}outreach max <n>\` — Altera teto de tentativas no modo \`valid\` (1–5000)`,
    `• \`${p}outreach delay <min> [max]\` — Pausa entre envios em segundos (mín. 5s)`,
    `• \`${p}outreach checkdelay <min> [max]\` — Pausa entre checagens inválidas em segundos (mín. 1s)`,
    `• \`${p}outreach range <8-9|6-9|1-9|0-9>\` — Faixa do dígito após o 9`,
    `• \`${p}outreach ddds [UF]\` — Lista os 67 DDDs oficiais do Brasil`,
    '',
    '_Suporta spintax no texto: ex. `{Olá|Oi|E aí}`_',
  ].join('\n')
}

export function createDivulgarCommand(outreachService: OutreachService) {
  return function handleDivulgar(ctx: CommandContext): void {
    if (!ctx.isOwner) {
      ctx.reply(
        formatOperationalTextForPlatform(
          CONTENT[ctx.lang].feedback.ownerOnly,
          ctx.platform
        )
      )
      return
    }

    if (ctx.platform !== 'whatsapp') {
      ctx.reply('O comando de divulgação por DDD é exclusivo para WhatsApp.')
      return
    }

    const p = env.BOT_PREFIX
    const sub = ctx.args[0]?.toLowerCase()

    if (!sub || sub === 'status') {
      ctx.reply(formatStatusReply(outreachService))
      return
    }

    if (sub === 'help' || sub === 'ajuda') {
      ctx.reply(formatHelpReply())
      return
    }

    if (sub === 'stop' || sub === 'parar') {
      const stopped = outreachService.stopCampaign()
      ctx.reply(
        stopped
          ? 'Sinal de parada enviado. Encerrando a campanha ativa...'
          : 'Não há nenhuma campanha ativa no momento.'
      )
      return
    }

    if (sub === 'ddds' || sub === 'ddd') {
      ctx.reply(formatDddList(ctx.args[1]))
      return
    }

    if (sub === 'count' || sub === 'qtd') {
      const n = parseStrictInt(ctx.args[1])
      if (n === null) {
        ctx.reply(`Uso: ${p}outreach count <numero>`)
        return
      }
      try {
        const updated = setOutreachCount(n, ctx.senderId)
        ctx.reply(`Quantidade de divulgação atualizada para *${updated}*.`)
      } catch (err) {
        ctx.reply(err instanceof Error ? err.message : 'Valor inválido.')
      }
      return
    }

    if (sub === 'mode' || sub === 'modo') {
      const modeArg = ctx.args[1]
      if (!modeArg) {
        ctx.reply(`Uso: ${p}outreach mode <valid|attempts>`)
        return
      }
      try {
        const updated = setOutreachMode(modeArg, ctx.senderId)
        ctx.reply(
          `Modo de divulgação atualizado para *${formatModeLabel(updated)}*.`
        )
      } catch (err) {
        ctx.reply(err instanceof Error ? err.message : 'Modo inválido.')
      }
      return
    }

    if (sub === 'max') {
      const n = parseStrictInt(ctx.args[1])
      if (n === null) {
        ctx.reply(`Uso: ${p}outreach max <numero>`)
        return
      }
      try {
        const updated = setOutreachMaxAttempts(n, ctx.senderId)
        ctx.reply(`Limite máximo de tentativas atualizado para *${updated}*.`)
      } catch (err) {
        ctx.reply(err instanceof Error ? err.message : 'Valor inválido.')
      }
      return
    }

    if (sub === 'delay') {
      const min = parseStrictInt(ctx.args[1])
      const max = ctx.args[2] ? parseStrictInt(ctx.args[2]) : min
      if (min === null || max === null) {
        ctx.reply(`Uso: ${p}outreach delay <minSeg> [maxSeg]`)
        return
      }
      try {
        const updated = setOutreachDelayRange(min, max, ctx.senderId)
        ctx.reply(
          `Delay de envio atualizado para *${updated.minSec}s a ${updated.maxSec}s*.`
        )
      } catch (err) {
        ctx.reply(err instanceof Error ? err.message : 'Intervalo inválido.')
      }
      return
    }

    if (sub === 'checkdelay') {
      const min = parseStrictInt(ctx.args[1])
      const max = ctx.args[2] ? parseStrictInt(ctx.args[2]) : min
      if (min === null || max === null) {
        ctx.reply(`Uso: ${p}outreach checkdelay <minSeg> [maxSeg]`)
        return
      }
      try {
        const updated = setOutreachCheckDelayRange(min, max, ctx.senderId)
        ctx.reply(
          `Delay de checagem atualizado para *${updated.minSec}s a ${updated.maxSec}s*.`
        )
      } catch (err) {
        ctx.reply(err instanceof Error ? err.message : 'Intervalo inválido.')
      }
      return
    }

    if (sub === 'range' || sub === 'faixa') {
      const rangeArg = ctx.args[1]
      if (!rangeArg) {
        ctx.reply(`Uso: ${p}outreach range <8-9|6-9|1-9|0-9>`)
        return
      }
      try {
        const updated = setOutreachDigitRange(rangeArg, ctx.senderId)
        ctx.reply(`Faixa pós-9 atualizada para *${updated}*.`)
      } catch (err) {
        ctx.reply(err instanceof Error ? err.message : 'Faixa inválida.')
      }
      return
    }

    const extracted = extractOutreachCampaignInput(ctx.text, p)
    const dddCandidate = extracted?.ddd ?? (/^\d{2}$/.test(sub) ? sub : '')

    if (!dddCandidate) {
      ctx.reply(
        `Subcomando inválido. Use \`${p}outreach help\` para ver as opções.`
      )
      return
    }

    const message = extracted?.message ?? ''
    if (!message) {
      ctx.reply(
        `Informe a mensagem após o DDD. Exemplo: ${p}outreach ${dddCandidate} Olá!`
      )
      return
    }

    try {
      const result = outreachService.startCampaign({
        ddd: dddCandidate,
        rawMessage: message,
        requestedBy: ctx.senderId,
        notify: (summary) => ctx.reply(summary),
      })

      const cfg = result.config ?? getOutreachConfig()
      const maxLabel =
        cfg.mode === 'tentativas' ? cfg.count : cfg.maxAttempts

      ctx.reply(
        `*Campanha #${result.campaignId} iniciada!*\n` +
          `• DDD: ${result.ddd} (${result.estado} / ${result.uf})\n` +
          `• Modo: \`${formatModeLabel(cfg.mode)}\` | Meta: \`${cfg.count}\` | Teto tentativas: \`${maxLabel}\`\n` +
          `• Delay envio: \`${cfg.delayMinSec}s–${cfg.delayMaxSec}s\` | Faixa: \`${cfg.digitRange}\`\n\n` +
          `Use \`${p}outreach status\` para acompanhar ou \`${p}outreach stop\` para cancelar.`
      )
    } catch (err) {
      ctx.reply(
        err instanceof Error ? err.message : 'Não foi possível iniciar a campanha.'
      )
    }
  }
}
