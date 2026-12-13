/**
 * Armazenamento portatil multi-contas de sessao do Gemini Web
 * src/modules/gemini/geminiSessionStore.ts
 *
 * Salva e recupera os cookies de autenticacao (__Secure-1PSID e __Secure-1PSIDTS)
 * para uma ou varias contas nomeadas em `data/gemini-session.json`.
 * Mantem retrocompatibilidade com o formato legado de conta unica e fallback
 * para as variaveis do `.env`.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { env } from '../../config/env.js'

export interface GeminiSessionCookies {
  secure1PSID: string
  secure1PSIDTS?: string
  secure1PSIDCC?: string
  allCookies?: Record<string, string>
  updatedAt?: string
}

export interface GeminiAccountRecord {
  name: string
  secure1PSID: string
  secure1PSIDTS?: string
  secure1PSIDCC?: string
  allCookies?: Record<string, string>
  gemId?: string
  gemPromptHash?: string
  updatedAt: string
}

interface GeminiStoreFile {
  activeAccount: string | null
  accounts: Record<string, GeminiAccountRecord>
  envGem?: {
    gemId: string
    gemPromptHash: string
  }
}

interface LegacyGeminiStoreFile {
  secure1PSID?: string
  secure1PSIDTS?: string
  updatedAt?: string
}

function getSessionFilePath(): string {
  const custom = process.env.GEMINI_SESSION_FILE?.trim()
  if (custom) {
    return path.resolve(custom)
  }
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
    return path.join(
      os.tmpdir(),
      `spectro-gemini-session-test-${process.pid}.json`
    )
  }
  return path.resolve(process.cwd(), 'data', 'gemini-session.json')
}

export function normalizeAccountName(name: string): string {
  const normalized = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')

  return normalized || 'principal'
}

function readStoreFile(): GeminiStoreFile {
  const filePath = getSessionFilePath()
  if (!existsSync(filePath)) {
    return { activeAccount: null, accounts: {} }
  }

  try {
    const raw = readFileSync(filePath, 'utf-8')
    const parsed = JSON.parse(raw) as GeminiStoreFile | LegacyGeminiStoreFile

    if (
      parsed &&
      typeof parsed === 'object' &&
      'accounts' in parsed &&
      parsed.accounts &&
      typeof parsed.accounts === 'object'
    ) {
      const accounts: Record<string, GeminiAccountRecord> = {}
      for (const [rawKey, value] of Object.entries(parsed.accounts)) {
        if (!value || typeof value !== 'object') continue
        const psid = value.secure1PSID?.trim()
        if (!psid) continue
        const key = normalizeAccountName(value.name || rawKey)
        accounts[key] = {
          name: key,
          secure1PSID: psid,
          secure1PSIDTS: value.secure1PSIDTS?.trim() || undefined,
          secure1PSIDCC: value.secure1PSIDCC?.trim() || undefined,
          allCookies:
            value.allCookies && typeof value.allCookies === 'object'
              ? value.allCookies
              : undefined,
          gemId: value.gemId?.trim() || undefined,
          gemPromptHash: value.gemPromptHash?.trim() || undefined,
          updatedAt: value.updatedAt || new Date().toISOString(),
        }
      }

      const rawActive = parsed.activeAccount
        ? normalizeAccountName(parsed.activeAccount)
        : null
      const activeAccount =
        rawActive && accounts[rawActive]
          ? rawActive
          : (Object.keys(accounts)[0] ?? null)

      return {
        activeAccount,
        accounts,
        envGem:
          parsed.envGem &&
          typeof parsed.envGem.gemId === 'string' &&
          typeof parsed.envGem.gemPromptHash === 'string'
            ? parsed.envGem
            : undefined,
      }
    }

    // Formato legado: { secure1PSID, secure1PSIDTS, updatedAt }
    const legacy = parsed as LegacyGeminiStoreFile
    const legacyPsid = legacy.secure1PSID?.trim()
    if (legacyPsid) {
      return {
        activeAccount: 'principal',
        accounts: {
          principal: {
            name: 'principal',
            secure1PSID: legacyPsid,
            secure1PSIDTS: legacy.secure1PSIDTS?.trim() || undefined,
            updatedAt: legacy.updatedAt || new Date().toISOString(),
          },
        },
      }
    }
  } catch {
    // Ignora arquivo corrompido e trata como vazio
  }

  return { activeAccount: null, accounts: {} }
}

function writeStoreFile(store: GeminiStoreFile): void {
  const filePath = getSessionFilePath()
  const dir = path.dirname(filePath)
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }
  writeFileSync(filePath, JSON.stringify(store, null, 2), 'utf-8')
}

function getEnvAccountFallback(): GeminiAccountRecord | null {
  const envPsid = env.GEMINI_WEB_COOKIE_PSID?.trim()
  if (!envPsid) return null

  const store = readStoreFile()
  return {
    name: 'env',
    secure1PSID: envPsid,
    secure1PSIDTS: env.GEMINI_WEB_COOKIE_PSIDTS?.trim() || undefined,
    gemId: store.envGem?.gemId,
    gemPromptHash: store.envGem?.gemPromptHash,
    updatedAt: '',
  }
}

export function listGeminiAccounts(): {
  activeAccount: string | null
  accounts: GeminiAccountRecord[]
} {
  const store = readStoreFile()
  const accounts = Object.values(store.accounts).sort((a, b) =>
    a.name.localeCompare(b.name)
  )
  return {
    activeAccount: store.activeAccount,
    accounts,
  }
}

export function getActiveGeminiAccountName(): string {
  const store = readStoreFile()
  if (store.activeAccount && store.accounts[store.activeAccount]) {
    return store.activeAccount
  }
  const firstKey = Object.keys(store.accounts)[0]
  if (firstKey) return firstKey

  if (env.GEMINI_WEB_COOKIE_PSID?.trim()) {
    return 'env'
  }
  return 'principal'
}

export function getActiveGeminiAccount(): GeminiAccountRecord | null {
  const store = readStoreFile()
  const active = store.activeAccount
    ? store.accounts[store.activeAccount]
    : undefined
  if (active) {
    return active
  }
  const firstAccount = Object.values(store.accounts)[0]
  if (firstAccount) return firstAccount

  return getEnvAccountFallback()
}

export function saveGeminiAccount(
  name: string,
  cookies: {
    secure1PSID: string
    secure1PSIDTS?: string
    secure1PSIDCC?: string
    allCookies?: Record<string, string>
  },
  setActive = true
): GeminiAccountRecord {
  const normalizedName = normalizeAccountName(name)
  const store = readStoreFile()
  const previous = store.accounts[normalizedName]
  const now = new Date().toISOString()

  const record: GeminiAccountRecord = {
    name: normalizedName,
    secure1PSID: cookies.secure1PSID.trim(),
    secure1PSIDTS: cookies.secure1PSIDTS?.trim() || undefined,
    secure1PSIDCC: cookies.secure1PSIDCC?.trim() || undefined,
    allCookies: cookies.allCookies || previous?.allCookies,
    gemId: previous?.gemId,
    gemPromptHash: previous?.gemPromptHash,
    updatedAt: now,
  }

  store.accounts[normalizedName] = record
  if (setActive || !store.activeAccount || !store.accounts[store.activeAccount]) {
    store.activeAccount = normalizedName
  }

  writeStoreFile(store)
  return record
}

export function setActiveGeminiAccount(name: string): boolean {
  const normalizedName = normalizeAccountName(name)
  const store = readStoreFile()
  if (!store.accounts[normalizedName]) {
    return false
  }

  store.activeAccount = normalizedName
  writeStoreFile(store)
  return true
}

export function deleteGeminiAccount(name: string): boolean {
  const normalizedName = normalizeAccountName(name)
  const store = readStoreFile()
  if (!store.accounts[normalizedName]) {
    return false
  }

  delete store.accounts[normalizedName]
  if (store.activeAccount === normalizedName) {
    store.activeAccount = Object.keys(store.accounts).sort()[0] ?? null
  }

  writeStoreFile(store)
  return true
}

export function updateGeminiAccountGem(
  name: string,
  gemId: string,
  gemPromptHash: string
): void {
  const normalizedName = normalizeAccountName(name)
  const store = readStoreFile()

  if (normalizedName === 'env' && !store.accounts.env) {
    if (!env.GEMINI_WEB_COOKIE_PSID?.trim()) return
    store.envGem = { gemId, gemPromptHash }
    writeStoreFile(store)
    return
  }

  const account = store.accounts[normalizedName]
  if (!account) return

  account.gemId = gemId
  account.gemPromptHash = gemPromptHash
  writeStoreFile(store)
}

export function getGeminiCookies(): GeminiSessionCookies | null {
  const active = getActiveGeminiAccount()
  if (!active) return null

  return {
    secure1PSID: active.secure1PSID,
    secure1PSIDTS: active.secure1PSIDTS,
    secure1PSIDCC: active.secure1PSIDCC,
    allCookies: active.allCookies,
    updatedAt: active.updatedAt || undefined,
  }
}

export function setGeminiCookies(cookies: {
  secure1PSID: string
  secure1PSIDTS?: string
}): void {
  const store = readStoreFile()
  const targetName =
    store.activeAccount && store.accounts[store.activeAccount]
      ? store.activeAccount
      : 'principal'

  saveGeminiAccount(targetName, cookies, true)
}

export function hasGeminiSession(): boolean {
  const session = getGeminiCookies()
  return session !== null && session.secure1PSID.length > 0
}
