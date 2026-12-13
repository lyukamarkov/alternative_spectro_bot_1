/**
 * Ghost Cleaner Scheduler -- src/scheduler/ghostScheduler.ts
 *
 * Job diario executado na madrugada (04:00) para limpar membros inativos
 * nos grupos de WhatsApp com o recurso de ghosts ativado.
 */

import { eq } from 'drizzle-orm'
import { schedule } from 'node-cron'
import type { Logger } from 'pino'

import { env } from '../config/env.js'
import type { WaClient } from '../core/waClient.js'
import { db } from '../db/index.js'
import { ghostSettings } from '../db/schema.js'
import { cleanGhosts, type GhostDays } from '../modules/groups/services/ghostService.js'

export function startGhostScheduler(
  waClient: WaClient | null,
  logger: Logger
): void {
  if (!waClient) {
    logger.info('WhatsApp client indisponivel -- ghost scheduler nao iniciado')
    return
  }

  const log = logger.child({ module: 'ghost-scheduler' })
  const cronExpr = '0 4 * * *' // 04:00 diariamente

  schedule(
    cronExpr,
    () => {
      void runGhostCleaningJob(waClient, log)
    },
    { timezone: env.TIMEZONE }
  )

  log.info({ cronExpr, timezone: env.TIMEZONE }, 'Ghost cleaner agendado para as 04:00')
}

export async function runGhostCleaningJob(
  waClient: WaClient,
  logger: Logger
): Promise<void> {
  try {
    const activeGroups = await db
      .select()
      .from(ghostSettings)
      .where(eq(ghostSettings.enabled, true))

    if (activeGroups.length === 0) {
      logger.debug('Nenhum grupo com limpeza de ghosts ativada')
      return
    }

    logger.info(
      { count: activeGroups.length },
      'Iniciando rotina diaria de limpeza de ghosts'
    )

    for (const group of activeGroups) {
      try {
        const result = await cleanGhosts(
          group.groupJid,
          waClient,
          group.days as GhostDays
        )
        logger.info(
          {
            groupJid: result.groupJid,
            days: result.days,
            scanned: result.scannedGhosts,
            removed: result.removedCount,
            failed: result.failedCount,
            botNotAdmin: result.botNotAdmin,
          },
          'Limpeza de ghosts concluida no grupo'
        )
      } catch (err) {
        logger.error(
          { groupJid: group.groupJid, err },
          'Erro ao executar limpeza de ghosts no grupo'
        )
      }
    }
  } catch (err) {
    logger.error({ err }, 'Falha na execucao do job de limpeza de ghosts')
  }
}
