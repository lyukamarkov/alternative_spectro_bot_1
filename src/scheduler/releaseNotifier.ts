/**
 * Release Notifier -- src/scheduler/releaseNotifier.ts
 *
 * Job diario que roda no horario configurado (RELEASE_NOTIFY_HOUR).
 * Para cada lancamento com data = hoje:
 *   1. Notifica todos os grupos ativos no idioma do grupo
 *   2. Remove o release do banco (ja foi lancado)
 */

import { schedule } from 'node-cron'
import { eq } from 'drizzle-orm'
import type { Logger } from 'pino'

import { CONTENT, type Lang } from '../content/index.js'
import { env } from '../config/env.js'
import { db } from '../db/index.js'
import { groups, releases } from '../db/schema.js'
import type { WaClient } from '../core/waClient.js'

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

export function startReleaseNotifier(client: WaClient, logger: Logger): void {
  const log = logger.child({ module: 'release-notifier' })

  // Roda todo dia as RELEASE_NOTIFY_HOUR:00 no timezone configurado
  const cronExpr = `0 ${env.RELEASE_NOTIFY_HOUR} * * *`

  schedule(
    cronExpr,
    () => { void checkAndNotify(client, log) },
    { timezone: env.TIMEZONE }
  )

  log.info(
    { hour: env.RELEASE_NOTIFY_HOUR, timezone: env.TIMEZONE },
    'Release notifier agendado'
  )
}

// ---------------------------------------------------------------------------
// Job principal
// ---------------------------------------------------------------------------

async function checkAndNotify(client: WaClient, logger: Logger): Promise<void> {
  const today = getTodayStr(env.TIMEZONE)
  logger.info({ today }, 'Verificando lancamentos do dia')

  const todaysReleases = db
    .select()
    .from(releases)
    .where(eq(releases.date, today))
    .all()

  if (todaysReleases.length === 0) {
    logger.debug({ today }, 'Nenhum lancamento hoje')
    return
  }

  // Todos os grupos com bot ativo
  const activeGroups = db
    .select()
    .from(groups)
    .where(eq(groups.enabled, true))
    .all()

  if (activeGroups.length === 0) {
    logger.warn('Nenhum grupo ativo para notificar')
    return
  }

  for (const release of todaysReleases) {
    logger.info({ title: release.title, artist: release.artist }, 'Notificando lancamento')

    for (const group of activeGroups) {
      const lang = (group.language ?? 'us') as Lang
      const msg = CONTENT[lang].releaseNotification
        .replace('{{title}}', release.title)
        .replace('{{artist}}', release.artist)

      // automated = true: respeita janela horaria anti-ban
      client.sendText(group.jid, msg, true)
    }

    // Remove do banco -- ja foi lancado
    db.delete(releases).where(eq(releases.id, release.id)).run()
    logger.info({ id: release.id, title: release.title }, 'Release notificado e removido')
  }
}

// ---------------------------------------------------------------------------
// Utilitario
// ---------------------------------------------------------------------------

/** Retorna a data de hoje no formato YYYY-MM-DD no timezone configurado */
function getTodayStr(timezone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}
