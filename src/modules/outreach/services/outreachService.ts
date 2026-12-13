/**
 * Engine de campanhas de divulgacao por DDD -- src/modules/outreach/services/outreachService.ts
 *
 * Responsavel por gerar numeros unicos por DDD, desduplicar contra o SQLite
 * (por telefone e por JID), validar via WaClient.checkWhatsAppNumber, resolver
 * spintax e enviar via WaClient.sendText (passando exclusivamente pela OutboundQueue).
 */

import { randomInt } from 'node:crypto'

import { eq, sql } from 'drizzle-orm'
import type { Logger } from 'pino'

import type { WaClient } from '../../../core/waClient.js'
import { db } from '../../../db/index.js'
import { outreachCampaigns, outreachNumbers } from '../../../db/schema.js'
import { getDddInfo, isValidDdd, normalizeDdd } from './brDdds.js'
import {
  getOutreachConfig,
  type OutreachConfig,
  type OutreachDigitRange,
  type OutreachMode,
} from './outreachSettings.js'
import { resolveSpintax } from './spintax.js'

export type OutreachCampaignStopReason =
  | 'target_reached'
  | 'max_attempts'
  | 'owner_stopped'
  | 'consecutive_errors'
  | 'interrupted_on_restart'

export type OutreachCampaignStatus =
  | 'running'
  | 'completed'
  | 'stopped'
  | 'failed'
  | 'interrupted'

export interface ActiveCampaignProgress {
  campaignId: number
  ddd: string
  mode: OutreachMode
  targetCount: number
  maxAttempts: number
  attemptsCount: number
  validCount: number
  invalidCount: number
  sentCount: number
  failedCount: number
  elapsedMs: number
}

export interface OutreachTotals {
  total: number
  validSent: number
  invalid: number
  sendFailed: number
}

export interface OutreachStatusSnapshot {
  config: OutreachConfig
  activeCampaign: ActiveCampaignProgress | null
  totals: OutreachTotals
}

export interface StartCampaignInput {
  ddd: string
  rawMessage: string
  requestedBy: string
  notify: (text: string) => void
}

export interface StartCampaignResult {
  campaignId: number
  ddd: string
  estado: string
  uf: string
  config: OutreachConfig
}

export interface OutreachServiceOptions {
  waClient: WaClient
  logger: Logger
  sleepFn?: (ms: number, signal: AbortSignal) => Promise<void>
  randomIntFn?: (min: number, maxExclusive: number) => number
}

const MAX_CONSECUTIVE_ERRORS = 5
const MAX_GENERATION_COLLISIONS = 200

const DIGIT_RANGE_BOUNDS: Record<
  OutreachDigitRange,
  readonly [min: number, maxExclusive: number]
> = {
  '8-9': [8, 10],
  '6-9': [6, 10],
  '1-9': [1, 10],
  '0-9': [0, 10],
}

export function defaultAbortableSleep(
  ms: number,
  signal: AbortSignal
): Promise<void> {
  if (ms <= 0 || signal.aborted) {
    return Promise.resolve()
  }

  return new Promise((resolve) => {
    const onAbort = (): void => {
      clearTimeout(timer)
      resolve()
    }

    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)

    signal.addEventListener('abort', onAbort, { once: true })
  })
}

interface ActiveRunState {
  campaignId: number
  ddd: string
  mode: OutreachMode
  targetCount: number
  maxAttempts: number
  attemptsCount: number
  validCount: number
  invalidCount: number
  sentCount: number
  failedCount: number
  startedAtMs: number
  controller: AbortController
  promise: Promise<void>
}

export class OutreachService {
  private readonly waClient: WaClient
  private readonly logger: Logger
  private readonly sleepFn: (ms: number, signal: AbortSignal) => Promise<void>
  private readonly randomIntFn: (min: number, maxExclusive: number) => number
  private activeRun: ActiveRunState | null = null

  constructor(options: OutreachServiceOptions) {
    this.waClient = options.waClient
    this.logger = options.logger.child({ module: 'outreach-service' })
    this.sleepFn = options.sleepFn ?? defaultAbortableSleep
    this.randomIntFn =
      options.randomIntFn ?? ((min, maxExclusive) => randomInt(min, maxExclusive))
  }

  /**
   * Marca campanhas que ficaram como `running` apos queda/reinicio do processo
   * como `interrupted` no startup.
   */
  recoverInterruptedCampaigns(): number {
    const now = new Date()
    const result = db
      .update(outreachCampaigns)
      .set({
        status: 'interrupted',
        stopReason: 'interrupted_on_restart',
        finishedAt: now,
      })
      .where(eq(outreachCampaigns.status, 'running'))
      .run()

    if (result.changes > 0) {
      this.logger.warn(
        { recovered: result.changes },
        'Campanhas interrompidas recuperadas no startup'
      )
    }

    return result.changes
  }

  getStatus(): OutreachStatusSnapshot {
    const config = getOutreachConfig()

    const groupedRows = db
      .select({
        status: outreachNumbers.status,
        count: sql<number>`count(*)`,
      })
      .from(outreachNumbers)
      .groupBy(outreachNumbers.status)
      .all()

    let validSent = 0
    let invalid = 0
    let sendFailed = 0

    for (const row of groupedRows) {
      if (row.status === 'valid_sent') validSent = row.count
      else if (row.status === 'invalid') invalid = row.count
      else if (row.status === 'send_failed') sendFailed = row.count
    }

    const totals: OutreachTotals = {
      total: validSent + invalid + sendFailed,
      validSent,
      invalid,
      sendFailed,
    }

    const activeCampaign: ActiveCampaignProgress | null = this.activeRun
      ? {
          campaignId: this.activeRun.campaignId,
          ddd: this.activeRun.ddd,
          mode: this.activeRun.mode,
          targetCount: this.activeRun.targetCount,
          maxAttempts: this.activeRun.maxAttempts,
          attemptsCount: this.activeRun.attemptsCount,
          validCount: this.activeRun.validCount,
          invalidCount: this.activeRun.invalidCount,
          sentCount: this.activeRun.sentCount,
          failedCount: this.activeRun.failedCount,
          elapsedMs: Math.max(0, Date.now() - this.activeRun.startedAtMs),
        }
      : null

    return { config, activeCampaign, totals }
  }

  startCampaign(input: StartCampaignInput): StartCampaignResult {
    if (this.activeRun) {
      throw new Error(
        `Já existe uma campanha em andamento (#${this.activeRun.campaignId}, DDD ${this.activeRun.ddd}). Use parar antes de iniciar outra.`
      )
    }

    const ddd = normalizeDdd(input.ddd)
    const dddInfo = getDddInfo(ddd)
    if (!dddInfo || !isValidDdd(ddd)) {
      throw new Error(
        `DDD "${input.ddd}" não é um código brasileiro válido da ANATEL.`
      )
    }

    if (!input.rawMessage.trim()) {
      throw new Error('A mensagem de divulgação não pode ficar vazia.')
    }

    if (typeof this.waClient.checkWhatsAppNumber !== 'function') {
      throw new Error(
        'O cliente WhatsApp atual não suporta verificação de números.'
      )
    }

    const config = getOutreachConfig()
    const now = new Date()
    const maxAttempts =
      config.mode === 'tentativas' ? config.count : config.maxAttempts

    const inserted = db
      .insert(outreachCampaigns)
      .values({
        ddd,
        mode: config.mode,
        targetCount: config.count,
        maxAttempts,
        messagePreview: input.rawMessage.slice(0, 120),
        status: 'running',
        requestedBy: input.requestedBy,
        startedAt: now,
      })
      .returning({ id: outreachCampaigns.id })
      .get()

    const controller = new AbortController()
    const runState: ActiveRunState = {
      campaignId: inserted.id,
      ddd,
      mode: config.mode,
      targetCount: config.count,
      maxAttempts,
      attemptsCount: 0,
      validCount: 0,
      invalidCount: 0,
      sentCount: 0,
      failedCount: 0,
      startedAtMs: now.getTime(),
      controller,
      promise: Promise.resolve(),
    }

    this.activeRun = runState
    runState.promise = this.runLoop(runState, config, input.rawMessage, input.notify)

    return {
      campaignId: inserted.id,
      ddd,
      estado: dddInfo.estado,
      uf: dddInfo.uf,
      config,
    }
  }

  stopCampaign(): boolean {
    if (!this.activeRun) return false
    this.activeRun.controller.abort()
    return true
  }

  async waitForActiveCampaign(): Promise<void> {
    if (this.activeRun) {
      await this.activeRun.promise
    }
  }

  private generateUniquePhone(
    ddd: string,
    digitRange: OutreachDigitRange,
    seenPhones: Set<string>
  ): string | null {
    const [digitMin, digitMaxExclusive] = DIGIT_RANGE_BOUNDS[digitRange]

    for (let i = 0; i < MAX_GENERATION_COLLISIONS; i += 1) {
      const secondDigit = this.randomIntFn(digitMin, digitMaxExclusive)
      const tail = this.randomIntFn(0, 10_000_000).toString().padStart(7, '0')
      const candidate = `55${ddd}9${secondDigit}${tail}`

      if (seenPhones.has(candidate)) {
        continue
      }

      const existing = db
        .select({ id: outreachNumbers.id })
        .from(outreachNumbers)
        .where(eq(outreachNumbers.phone, candidate))
        .get()

      seenPhones.add(candidate)
      if (!existing) {
        return candidate
      }
    }

    return null
  }

  private pickDelayMs(minSec: number, maxSec: number): number {
    const minMs = minSec * 1000
    const maxMs = maxSec * 1000
    if (maxMs <= minMs) return minMs
    return this.randomIntFn(minMs, maxMs + 1)
  }

  private shouldContinue(runState: ActiveRunState): boolean {
    if (runState.controller.signal.aborted) return false
    if (runState.mode === 'tentativas') {
      return runState.attemptsCount < runState.targetCount
    }
    return (
      runState.sentCount < runState.targetCount &&
      runState.attemptsCount < runState.maxAttempts
    )
  }

  private syncCampaignProgress(runState: ActiveRunState): void {
    db.update(outreachCampaigns)
      .set({
        attemptsCount: runState.attemptsCount,
        validCount: runState.validCount,
        invalidCount: runState.invalidCount,
        sentCount: runState.sentCount,
        failedCount: runState.failedCount,
      })
      .where(eq(outreachCampaigns.id, runState.campaignId))
      .run()
  }

  private async runLoop(
    runState: ActiveRunState,
    config: OutreachConfig,
    rawMessage: string,
    notify: (text: string) => void
  ): Promise<void> {
    const seenPhones = new Set<string>()
    const seenJids = new Set<string>()
    const { signal } = runState.controller

    let consecutiveErrors = 0
    let consecutiveDuplicateJids = 0
    let finalStatus: OutreachCampaignStatus = 'completed'
    let stopReason: OutreachCampaignStopReason = 'target_reached'

    try {
      while (this.shouldContinue(runState)) {
        const phone = this.generateUniquePhone(
          runState.ddd,
          config.digitRange,
          seenPhones
        )

        if (!phone) {
          stopReason = 'max_attempts'
          break
        }

        const check = await this.waClient.checkWhatsAppNumber!(phone)
        const checkedAt = new Date()

        if (check.status === 'error') {
          consecutiveErrors += 1
          this.logger.warn(
            {
              campaignId: runState.campaignId,
              phone,
              consecutiveErrors,
              reason: check.reason,
            },
            'Erro ao verificar numero no WhatsApp'
          )

          if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
            finalStatus = 'failed'
            stopReason = 'consecutive_errors'
            break
          }

          await this.sleepFn(
            this.pickDelayMs(config.checkDelayMinSec, config.checkDelayMaxSec),
            signal
          )
          continue
        }

        if (check.status === 'not_found') {
          consecutiveErrors = 0
          db.insert(outreachNumbers)
            .values({
              phone,
              ddd: runState.ddd,
              status: 'invalid',
              campaignId: runState.campaignId,
              checkedAt,
            })
            .onConflictDoNothing()
            .run()

          runState.attemptsCount += 1
          runState.invalidCount += 1
          this.syncCampaignProgress(runState)

          if (this.shouldContinue(runState)) {
            await this.sleepFn(
              this.pickDelayMs(
                config.checkDelayMinSec,
                config.checkDelayMaxSec
              ),
              signal
            )
          }
          continue
        }

        // check.status === 'exists'
        consecutiveErrors = 0

        const existingByJid = seenJids.has(check.jid)
          ? { id: -1 }
          : db
              .select({ id: outreachNumbers.id })
              .from(outreachNumbers)
              .where(eq(outreachNumbers.jid, check.jid))
              .get()

        if (existingByJid) {
          seenJids.add(check.jid)
          consecutiveDuplicateJids += 1
          if (consecutiveDuplicateJids >= runState.maxAttempts) {
            stopReason = 'max_attempts'
            break
          }
          continue
        }

        consecutiveDuplicateJids = 0

        if (signal.aborted) {
          break
        }

        const resolvedMessage = resolveSpintax(rawMessage)
        const sent = await this.waClient.sendText(check.jid, resolvedMessage, false)
        seenJids.add(check.jid)
        runState.attemptsCount += 1
        runState.validCount += 1

        if (sent) {
          db.insert(outreachNumbers)
            .values({
              phone,
              ddd: runState.ddd,
              jid: check.jid,
              status: 'valid_sent',
              campaignId: runState.campaignId,
              checkedAt,
              sentAt: new Date(),
            })
            .onConflictDoNothing()
            .run()

          runState.sentCount += 1
          consecutiveErrors = 0
        } else {
          db.insert(outreachNumbers)
            .values({
              phone,
              ddd: runState.ddd,
              jid: check.jid,
              status: 'send_failed',
              campaignId: runState.campaignId,
              checkedAt,
            })
            .onConflictDoNothing()
            .run()

          runState.failedCount += 1
          consecutiveErrors += 1
        }

        this.syncCampaignProgress(runState)

        if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
          finalStatus = 'failed'
          stopReason = 'consecutive_errors'
          break
        }

        if (this.shouldContinue(runState)) {
          await this.sleepFn(
            this.pickDelayMs(config.delayMinSec, config.delayMaxSec),
            signal
          )
        }
      }

      if (finalStatus !== 'failed') {
        if (signal.aborted) {
          finalStatus = 'stopped'
          stopReason = 'owner_stopped'
        } else if (
          runState.mode === 'validos' &&
          runState.sentCount < runState.targetCount &&
          runState.attemptsCount >= runState.maxAttempts
        ) {
          finalStatus = 'completed'
          stopReason = 'max_attempts'
        } else {
          finalStatus = 'completed'
          stopReason = 'target_reached'
        }
      }
    } catch (err) {
      this.logger.error(
        { err, campaignId: runState.campaignId },
        'Erro inesperado na execucao da campanha de divulgacao'
      )
      finalStatus = 'failed'
      stopReason = 'consecutive_errors'
    } finally {
      const finishedAt = new Date()
      db.update(outreachCampaigns)
        .set({
          attemptsCount: runState.attemptsCount,
          validCount: runState.validCount,
          invalidCount: runState.invalidCount,
          sentCount: runState.sentCount,
          failedCount: runState.failedCount,
          status: finalStatus,
          stopReason,
          finishedAt,
        })
        .where(eq(outreachCampaigns.id, runState.campaignId))
        .run()

      if (this.activeRun?.campaignId === runState.campaignId) {
        this.activeRun = null
      }

      try {
        notify(formatCampaignSummary(runState, finalStatus, stopReason))
      } catch (notifyErr) {
        this.logger.error(
          { err: notifyErr, campaignId: runState.campaignId },
          'Falha ao notificar resumo final da campanha'
        )
      }
    }
  }
}

const STOP_REASON_LABELS: Record<OutreachCampaignStopReason, string> = {
  target_reached: 'Meta atingida',
  max_attempts: 'Teto de tentativas atingido',
  owner_stopped: 'Interrompida pelo dono',
  consecutive_errors: 'Circuit breaker (5 erros consecutivos)',
  interrupted_on_restart: 'Interrompida por reinício',
}

function formatCampaignSummary(
  runState: ActiveRunState,
  status: OutreachCampaignStatus,
  stopReason: OutreachCampaignStopReason
): string {
  const statusLabel =
    status === 'completed'
      ? 'Concluída'
      : status === 'stopped'
        ? 'Parada'
        : 'Encerrada com falha'

  return (
    `*Campanha #${runState.campaignId} (DDD ${runState.ddd}) — ${statusLabel}*\n` +
    `Motivo: ${STOP_REASON_LABELS[stopReason]}\n` +
    `Modo: \`${runState.mode}\` | Meta: \`${runState.targetCount}\`\n` +
    `• Verificados: ${runState.attemptsCount}/${runState.maxAttempts}\n` +
    `• Válidos encontrados: ${runState.validCount}\n` +
    `• Enviados: ${runState.sentCount}\n` +
    `• Inválidos: ${runState.invalidCount}\n` +
    `• Falhas de envio: ${runState.failedCount}`
  )
}
