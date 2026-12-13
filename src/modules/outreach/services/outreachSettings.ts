/**
 * Configuracoes persistidas do modulo de divulgacao -- src/modules/outreach/services/outreachSettings.ts
 */

import { eq } from 'drizzle-orm'

import { db } from '../../../db/index.js'
import { settings } from '../../../db/schema.js'

export type OutreachMode = 'validos' | 'tentativas'
export type OutreachDigitRange = '8-9' | '6-9' | '1-9' | '0-9'

export interface OutreachConfig {
  count: number
  mode: OutreachMode
  maxAttempts: number
  delayMinSec: number
  delayMaxSec: number
  checkDelayMinSec: number
  checkDelayMaxSec: number
  digitRange: OutreachDigitRange
}

export const OUTREACH_SETTING_KEYS = {
  count: 'outreach_count',
  mode: 'outreach_mode',
  maxAttempts: 'outreach_max_attempts',
  delayMinSec: 'outreach_delay_min_sec',
  delayMaxSec: 'outreach_delay_max_sec',
  checkDelayMinSec: 'outreach_check_delay_min_sec',
  checkDelayMaxSec: 'outreach_check_delay_max_sec',
  digitRange: 'outreach_digit_range',
} as const

export const OUTREACH_DEFAULTS: OutreachConfig = {
  count: 10,
  mode: 'validos',
  maxAttempts: 100,
  delayMinSec: 20,
  delayMaxSec: 45,
  checkDelayMinSec: 3,
  checkDelayMaxSec: 7,
  digitRange: '6-9',
}

export const OUTREACH_LIMITS = {
  countMin: 1,
  countMax: 500,
  maxAttemptsMin: 1,
  maxAttemptsMax: 5000,
  sendDelayMinSec: 5,
  sendDelayMaxSec: 600,
  checkDelayMinSec: 1,
  checkDelayMaxSec: 120,
} as const

const VALID_MODES = new Set<OutreachMode>(['validos', 'tentativas'])
const VALID_DIGIT_RANGES = new Set<OutreachDigitRange>([
  '8-9',
  '6-9',
  '1-9',
  '0-9',
])

function getRawSetting(key: string): string | undefined {
  const row = db.select().from(settings).where(eq(settings.key, key)).get()
  return row?.value
}

function setRawSetting(key: string, value: string, updatedBy: string): void {
  const now = new Date()
  db.insert(settings)
    .values({
      key,
      value,
      updatedBy,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: settings.key,
      set: {
        value,
        updatedBy,
        updatedAt: now,
      },
    })
    .run()
}

function parseIntSetting(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  if (raw === undefined) return fallback
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return fallback
  }
  return parsed
}

export function getOutreachConfig(): OutreachConfig {
  const count = parseIntSetting(
    getRawSetting(OUTREACH_SETTING_KEYS.count),
    OUTREACH_DEFAULTS.count,
    OUTREACH_LIMITS.countMin,
    OUTREACH_LIMITS.countMax
  )

  const rawMode = getRawSetting(OUTREACH_SETTING_KEYS.mode)
  const mode: OutreachMode =
    rawMode && VALID_MODES.has(rawMode as OutreachMode)
      ? (rawMode as OutreachMode)
      : OUTREACH_DEFAULTS.mode

  const maxAttempts = parseIntSetting(
    getRawSetting(OUTREACH_SETTING_KEYS.maxAttempts),
    OUTREACH_DEFAULTS.maxAttempts,
    OUTREACH_LIMITS.maxAttemptsMin,
    OUTREACH_LIMITS.maxAttemptsMax
  )

  const delayMinSec = parseIntSetting(
    getRawSetting(OUTREACH_SETTING_KEYS.delayMinSec),
    OUTREACH_DEFAULTS.delayMinSec,
    OUTREACH_LIMITS.sendDelayMinSec,
    OUTREACH_LIMITS.sendDelayMaxSec
  )

  const parsedDelayMax = parseIntSetting(
    getRawSetting(OUTREACH_SETTING_KEYS.delayMaxSec),
    OUTREACH_DEFAULTS.delayMaxSec,
    OUTREACH_LIMITS.sendDelayMinSec,
    OUTREACH_LIMITS.sendDelayMaxSec
  )
  const delayMaxSec = Math.max(delayMinSec, parsedDelayMax)

  const checkDelayMinSec = parseIntSetting(
    getRawSetting(OUTREACH_SETTING_KEYS.checkDelayMinSec),
    OUTREACH_DEFAULTS.checkDelayMinSec,
    OUTREACH_LIMITS.checkDelayMinSec,
    OUTREACH_LIMITS.checkDelayMaxSec
  )

  const parsedCheckDelayMax = parseIntSetting(
    getRawSetting(OUTREACH_SETTING_KEYS.checkDelayMaxSec),
    OUTREACH_DEFAULTS.checkDelayMaxSec,
    OUTREACH_LIMITS.checkDelayMinSec,
    OUTREACH_LIMITS.checkDelayMaxSec
  )
  const checkDelayMaxSec = Math.max(checkDelayMinSec, parsedCheckDelayMax)

  const rawDigitRange = getRawSetting(OUTREACH_SETTING_KEYS.digitRange)
  const digitRange: OutreachDigitRange =
    rawDigitRange && VALID_DIGIT_RANGES.has(rawDigitRange as OutreachDigitRange)
      ? (rawDigitRange as OutreachDigitRange)
      : OUTREACH_DEFAULTS.digitRange

  return {
    count,
    mode,
    maxAttempts,
    delayMinSec,
    delayMaxSec,
    checkDelayMinSec,
    checkDelayMaxSec,
    digitRange,
  }
}

export function setOutreachCount(count: number, updatedBy: string): number {
  if (
    !Number.isInteger(count) ||
    count < OUTREACH_LIMITS.countMin ||
    count > OUTREACH_LIMITS.countMax
  ) {
    throw new Error(
      `Quantidade inválida. Informe um número inteiro entre ${OUTREACH_LIMITS.countMin} e ${OUTREACH_LIMITS.countMax}.`
    )
  }
  setRawSetting(OUTREACH_SETTING_KEYS.count, String(count), updatedBy)
  return count
}

const MODE_ALIASES: Record<string, OutreachMode> = {
  valid: 'validos',
  validos: 'validos',
  válidos: 'validos',
  attempts: 'tentativas',
  tentativas: 'tentativas',
}

export function setOutreachMode(
  mode: string,
  updatedBy: string
): OutreachMode {
  const mapped = MODE_ALIASES[mode.trim().toLowerCase()]
  if (!mapped || !VALID_MODES.has(mapped)) {
    throw new Error(
      'Modo inválido. Use "valid" ("validos") ou "attempts" ("tentativas").'
    )
  }
  setRawSetting(OUTREACH_SETTING_KEYS.mode, mapped, updatedBy)
  return mapped
}

export function setOutreachMaxAttempts(
  maxAttempts: number,
  updatedBy: string
): number {
  if (
    !Number.isInteger(maxAttempts) ||
    maxAttempts < OUTREACH_LIMITS.maxAttemptsMin ||
    maxAttempts > OUTREACH_LIMITS.maxAttemptsMax
  ) {
    throw new Error(
      `Limite de tentativas inválido. Informe um número inteiro entre ${OUTREACH_LIMITS.maxAttemptsMin} e ${OUTREACH_LIMITS.maxAttemptsMax}.`
    )
  }
  setRawSetting(
    OUTREACH_SETTING_KEYS.maxAttempts,
    String(maxAttempts),
    updatedBy
  )
  return maxAttempts
}

export function setOutreachDelayRange(
  minSec: number,
  maxSec: number,
  updatedBy: string
): { minSec: number; maxSec: number } {
  if (
    !Number.isInteger(minSec) ||
    !Number.isInteger(maxSec) ||
    minSec < OUTREACH_LIMITS.sendDelayMinSec ||
    maxSec > OUTREACH_LIMITS.sendDelayMaxSec ||
    minSec > maxSec
  ) {
    throw new Error(
      `Intervalo de envio inválido. Use valores entre ${OUTREACH_LIMITS.sendDelayMinSec}s e ${OUTREACH_LIMITS.sendDelayMaxSec}s com mínimo <= máximo.`
    )
  }
  setRawSetting(OUTREACH_SETTING_KEYS.delayMinSec, String(minSec), updatedBy)
  setRawSetting(OUTREACH_SETTING_KEYS.delayMaxSec, String(maxSec), updatedBy)
  return { minSec, maxSec }
}

export function setOutreachCheckDelayRange(
  minSec: number,
  maxSec: number,
  updatedBy: string
): { minSec: number; maxSec: number } {
  if (
    !Number.isInteger(minSec) ||
    !Number.isInteger(maxSec) ||
    minSec < OUTREACH_LIMITS.checkDelayMinSec ||
    maxSec > OUTREACH_LIMITS.checkDelayMaxSec ||
    minSec > maxSec
  ) {
    throw new Error(
      `Intervalo de checagem inválido. Use valores entre ${OUTREACH_LIMITS.checkDelayMinSec}s e ${OUTREACH_LIMITS.checkDelayMaxSec}s com mínimo <= máximo.`
    )
  }
  setRawSetting(
    OUTREACH_SETTING_KEYS.checkDelayMinSec,
    String(minSec),
    updatedBy
  )
  setRawSetting(
    OUTREACH_SETTING_KEYS.checkDelayMaxSec,
    String(maxSec),
    updatedBy
  )
  return { minSec, maxSec }
}

export function setOutreachDigitRange(
  digitRange: string,
  updatedBy: string
): OutreachDigitRange {
  const normalized = digitRange.trim() as OutreachDigitRange
  if (!VALID_DIGIT_RANGES.has(normalized)) {
    throw new Error('Faixa inválida. Use "8-9", "6-9", "1-9" ou "0-9".')
  }
  setRawSetting(OUTREACH_SETTING_KEYS.digitRange, normalized, updatedBy)
  return normalized
}
