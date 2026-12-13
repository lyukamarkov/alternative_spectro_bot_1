/**
 * AI Session Cleaner Scheduler -- src/scheduler/aiSessionCleaner.ts
 *
 * Job diario executado na madrugada (03:30) para remover sessoes de chat da
 * Spectro AI inativas ha mais de AI_SESSION_TTL_DAYS dias, tanto no SQLite
 * quanto no historico remoto da conta Gemini Web ativa.
 */

import { schedule } from 'node-cron'
import type { Logger } from 'pino'

import { env } from '../config/env.js'
import type { SpectroAiService } from '../modules/ai/spectroAiService.js'

export function startAiSessionCleaner(
  service: SpectroAiService,
  logger: Logger
): void {
  const log = logger.child({ module: 'ai-session-cleaner' })
  const cronExpr = '30 3 * * *'

  schedule(
    cronExpr,
    () => {
      void runAiSessionCleanupJob(service, log)
    },
    { timezone: env.TIMEZONE }
  )

  log.info(
    {
      cronExpr,
      timezone: env.TIMEZONE,
      ttlDays: env.AI_SESSION_TTL_DAYS,
    },
    'Limpeza automatica de sessoes IA agendada para as 03:30'
  )
}

export async function runAiSessionCleanupJob(
  service: SpectroAiService,
  logger: Logger
): Promise<void> {
  try {
    const summary = await service.cleanupExpiredSessions(
      env.AI_SESSION_TTL_DAYS
    )
    if (summary.scanned === 0) {
      logger.debug('Nenhuma sessao IA expirada para limpar')
      return
    }

    logger.info(summary, 'Limpeza diaria de sessoes IA concluida')
  } catch (err) {
    logger.error({ err }, 'Falha ao executar limpeza diaria de sessoes IA')
  }
}
