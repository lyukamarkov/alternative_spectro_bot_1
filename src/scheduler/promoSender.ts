/**
 * Promo Sender -- src/scheduler/promoSender.ts
 *
 * Job diario que roda no horario configurado (PROMO_HOUR).
 * Seleciona aleatoriamente um item de divulgacao que ainda nao foi
 * enviado no ciclo atual (baralho sem reposicao).
 *
 * Quando todos os items ativos forem enviados, o ciclo reseta
 * e o baralho e embaralhado novamente do zero.
 */

import { schedule } from 'node-cron'
import { and, eq } from 'drizzle-orm'
import type { Logger } from 'pino'

import { CONTENT, type Lang } from '../content/index.js'
import { env } from '../config/env.js'
import { db } from '../db/index.js'
import { groups, promoItems } from '../db/schema.js'
import type { WaClient } from '../core/waClient.js'

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

export function startPromoSender(client: WaClient, logger: Logger): void {
  const log = logger.child({ module: 'promo-sender' })

  const cronExpr = `0 ${env.PROMO_HOUR} * * *`

  schedule(
    cronExpr,
    () => { void sendPromo(client, log) },
    { timezone: env.TIMEZONE }
  )

  log.info(
    { hour: env.PROMO_HOUR, timezone: env.TIMEZONE },
    'Promo sender agendado'
  )
}

// ---------------------------------------------------------------------------
// Job principal
// ---------------------------------------------------------------------------

export async function sendPromo(client: WaClient, logger: Logger): Promise<void> {
  // Itens ativos ainda nao enviados no ciclo atual
  const pending = db
    .select()
    .from(promoItems)
    .where(and(eq(promoItems.active, true), eq(promoItems.cycleSent, false)))
    .all()

  // Ciclo completo -- reseta tudo e recomeça
  if (pending.length === 0) {
    const allActive = db
      .select()
      .from(promoItems)
      .where(eq(promoItems.active, true))
      .all()

    if (allActive.length === 0) {
      logger.warn('Nenhum item de promo ativo -- pulando')
      return
    }

    db.update(promoItems)
      .set({ cycleSent: false, updatedAt: new Date() })
      .where(eq(promoItems.active, true))
      .run()

    logger.info('Ciclo de promo completo -- resetado')
    // Re-busca apos reset
    const refreshed = db
      .select()
      .from(promoItems)
      .where(and(eq(promoItems.active, true), eq(promoItems.cycleSent, false)))
      .all()
    return await dispatchPromo(refreshed, client, logger)
  }

  return await dispatchPromo(pending, client, logger)
}

async function dispatchPromo(
  pending: Array<{ id: number; label: string }>,
  client: WaClient,
  logger: Logger
): Promise<void> {
  // Escolha aleatoria dentro dos pendentes
  const chosen = pending[Math.floor(Math.random() * pending.length)]!

  logger.info({ label: chosen.label }, 'Enviando promo')

  // Envia para todos os grupos ativos
  const activeGroups = db
    .select()
    .from(groups)
    .where(eq(groups.enabled, true))
    .all()

  for (const group of activeGroups) {
    const lang = (group.language ?? 'us') as Lang
    const msg = CONTENT[lang].promoMessages[chosen.label]

    if (!msg) {
      logger.warn({ label: chosen.label, lang }, 'Template de promo nao encontrado')
      continue
    }

    client.sendText(group.jid, msg, true)
  }

  // Marca como enviado no ciclo atual
  db.update(promoItems)
    .set({ cycleSent: true, updatedAt: new Date() })
    .where(eq(promoItems.id, chosen.id))
    .run()
}
