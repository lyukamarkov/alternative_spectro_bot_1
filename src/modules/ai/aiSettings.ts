/**
 * Estado da integracao de IA -- src/modules/ai/aiSettings.ts
 *
 * Persiste as flags globais `ai_enabled` e `sai_open_mode` na tabela `settings`.
 * A IA so responde quando `ai_enabled` e true E ha uma conta configurada.
 * Quando `sai_open_mode` e true (!opensai), `!sai` responde em qualquer chat
 * (inclusive PV/DM e grupos nao habilitados).
 */

import { eq } from 'drizzle-orm'

import { db } from '../../db/index.js'
import { settings } from '../../db/schema.js'

const AI_ENABLED_KEY = 'ai_enabled'
const SAI_OPEN_MODE_KEY = 'sai_open_mode'
const SAI_AUTO_MODE_KEY = 'sai_auto_mode'

function getSettingFlag(key: string): boolean {
  const row = db.select().from(settings).where(eq(settings.key, key)).get()
  return row?.value === 'true'
}

function setSettingFlag(key: string, enabled: boolean, updatedBy: string): void {
  const now = new Date()
  db.insert(settings)
    .values({
      key,
      value: String(enabled),
      updatedBy,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: settings.key,
      set: {
        value: String(enabled),
        updatedBy,
        updatedAt: now,
      },
    })
    .run()
}

export function isAiEnabled(): boolean {
  return getSettingFlag(AI_ENABLED_KEY)
}

export function setAiEnabled(enabled: boolean, updatedBy: string): void {
  setSettingFlag(AI_ENABLED_KEY, enabled, updatedBy)
}

export function isOpenSaiEnabled(): boolean {
  return getSettingFlag(SAI_OPEN_MODE_KEY)
}

export function setOpenSaiEnabled(enabled: boolean, updatedBy: string): void {
  setSettingFlag(SAI_OPEN_MODE_KEY, enabled, updatedBy)
}

export function isAutoSaiEnabled(): boolean {
  return getSettingFlag(SAI_AUTO_MODE_KEY)
}

export function setAutoSaiEnabled(enabled: boolean, updatedBy: string): void {
  setSettingFlag(SAI_AUTO_MODE_KEY, enabled, updatedBy)
}