/**
 * Release Notifier -- src/scheduler/releaseNotifier.ts
 *
 * Job diario que envia o calendario atual apenas aos grupos WhatsApp ativos.
 * O Discord recebe a agenda somente quando um dono executa !releases update,
 * evitando duplicacao no canal oficial.
 */

import { schedule } from 'node-cron'
import { asc, gte } from 'drizzle-orm'
import type { Logger } from 'pino'

import { env } from '../config/env.js'
import { db } from '../db/index.js'
import { releases } from '../db/schema.js'
import type { Broadcaster } from '../core/broadcaster.js'
import { getDateInTimezone } from '../core/time.js'
import { formatReleaseCalendarMessage } from '../modules/releases/calendarMessage.js'

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

export function startReleaseCalendarSender(
  broadcaster: Broadcaster,
  logger: Logger
): void {
  const log = logger.child({ module: 'release-calendar-sender' })

  const cronExpr = `0 ${env.RELEASE_CALENDAR_HOUR} * * *`

  schedule(
    cronExpr,
    () => {
      void sendCurrentCalendar(broadcaster, log)
    },
    { timezone: env.TIMEZONE }
  )

  log.info(
    { hour: env.RELEASE_CALENDAR_HOUR, timezone: env.TIMEZONE },
    'Envio diario do calendario de releases agendado'
  )
}

// ---------------------------------------------------------------------------
// Job principal
// ---------------------------------------------------------------------------

export async function sendCurrentCalendar(
  broadcaster: Broadcaster,
  logger: Logger
): Promise<void> {
  const today = getDateInTimezone(env.TIMEZONE)
  logger.info({ today }, 'Preparando calendario diario de lancamentos')

  const upcoming = db
    .select()
    .from(releases)
    .where(gte(releases.date, today))
    .orderBy(asc(releases.date))
    .all()

  if (upcoming.length === 0) {
    logger.debug({ today }, 'Nenhum lancamento futuro para enviar')
    return
  }

  const sent = await broadcaster.sendToEnabledChannels(
    (lang) => formatReleaseCalendarMessage(lang, upcoming),
    true,
    'whatsapp'
  )

  if (sent === 0) {
    logger.warn('Nenhum grupo WhatsApp habilitado recebeu o calendario diario')
    return
  }

  logger.info(
    { releases: upcoming.length, sent },
    'Calendario diario enviado aos grupos WhatsApp'
  )
}
