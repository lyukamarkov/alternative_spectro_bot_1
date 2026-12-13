/**
 * Orquestrador da Spectro AI por chat -- src/modules/ai/spectroAiService.ts
 *
 * Isola a memoria de cada chat (grupo WhatsApp, PV/DM ou canal Discord)
 * usando sessoes separadas no Gemini Web via GeminiWebClient e persistindo os
 * ponteiros (cid/rid/rcid) no SQLite.
 */

import type { Logger } from 'pino'

import { env } from '../../config/env.js'
import type { ChatPlatform } from '../../core/commands.js'
import {
  defaultGeminiWebClient,
  type GeminiWebClient,
} from '../gemini/geminiWebClient.js'
import {
  clearAiChatSessionMemory,
  expireAiChatSessionRow,
  findExpiredAiChatSessions,
  getAiChatSession,
  upsertAiChatSession,
  type AiChatType,
} from './aiChatSessionStore.js'
import {
  buildSpectroAiIdentityFallback,
  buildSpectroAiLeakRewritePrompt,
  buildSpectroAiPersonaPrompt,
  getSpectroAiPromptHash,
  hasForbiddenIdentityLeak,
  wrapSpectroAiUserTurn,
} from './prompt.js'

export interface SpectroAiChatInput {
  platform: ChatPlatform
  conversationId: string
  chatType: AiChatType
  senderName?: string
  message: string
}

export interface SpectroAiChatResult {
  content: string
  accountName: string
  cid: string | null
}

export interface SpectroAiCleanupSummary {
  scanned: number
  cleaned: number
  remoteDeleted: number
}

interface SpectroAiServiceOptions {
  client?: GeminiWebClient
  logger: Logger
  promptBuilder?: () => string
  promptHashBuilder?: () => string
}

export class SpectroAiService {
  private readonly client: GeminiWebClient
  private readonly logger: Logger
  private readonly promptBuilder: () => string
  private readonly promptHashBuilder: () => string
  private readonly chatLocks = new Map<string, Promise<unknown>>()

  constructor(options: SpectroAiServiceOptions) {
    this.client = options.client ?? defaultGeminiWebClient
    this.logger = options.logger.child({ module: 'spectro-ai' })
    this.promptBuilder = options.promptBuilder ?? buildSpectroAiPersonaPrompt
    this.promptHashBuilder =
      options.promptHashBuilder ?? getSpectroAiPromptHash
  }

  isConfigured(): boolean {
    return this.client.isConfigured()
  }

  getActiveAccountName(): string {
    return this.client.getActiveAccountName()
  }

  switchAccount(name: string): boolean {
    return this.client.switchAccount(name)
  }

  resetClient(): void {
    this.client.reset()
  }

  async init(): Promise<boolean> {
    return await this.client.init()
  }

  async chat(input: SpectroAiChatInput): Promise<SpectroAiChatResult | null> {
    if (!this.client.isConfigured()) {
      this.logger.warn('SpectroAiService.chat chamado sem conta Gemini ativa')
      return null
    }

    const lockKey = `${input.platform}:${input.conversationId}`
    return await this.withChatLock(lockKey, async () => {
      const accountName = this.client.getActiveAccountName()
      const existing = getAiChatSession(
        input.platform,
        input.conversationId,
        accountName
      )

      const trimmedMessage = input.message
        .trim()
        .slice(0, env.AI_MAX_PROMPT_CHARS)
      if (!trimmedMessage) return null

      const turnMessage =
        (input.chatType === 'group' || input.chatType === 'channel') &&
        input.senderName
          ? `[${input.senderName}]: ${trimmedMessage}`
          : trimmedMessage

      const personaPrompt = this.promptBuilder()
      const promptHash = this.promptHashBuilder()
      const gemId = await this.client.ensureSpectroGem(
        personaPrompt,
        promptHash
      )

      const hasExistingSession = Boolean(existing?.externalCid)
      const metadata = hasExistingSession
        ? [
            existing!.externalCid,
            existing!.externalRid ?? null,
            existing!.externalRcid ?? null,
          ]
        : null

      const buildTurnPrompt = (injectFullPersona: boolean): string => {
        if (gemId) {
          return turnMessage
        }
        return wrapSpectroAiUserTurn(
          turnMessage,
          injectFullPersona ? personaPrompt : undefined
        )
      }

      let response = await this.client.chatInSession({
        prompt: buildTurnPrompt(!hasExistingSession),
        metadata,
        gemId,
        model: env.AI_GEMINI_MODEL || undefined,
      })

      // Se a sessao remota expirou ou foi apagada manualmente no Gemini Web,
      // abre uma sessao nova para esse chat automaticamente.
      if (!response && hasExistingSession) {
        this.logger.warn(
          {
            platform: input.platform,
            conversationId: input.conversationId,
            accountName,
          },
          'Falha ao retomar sessao remota -- reiniciando memoria do chat'
        )
        response = await this.client.chatInSession({
          prompt: buildTurnPrompt(true),
          metadata: null,
          gemId,
          model: env.AI_GEMINI_MODEL || undefined,
        })
      }

      let rawText = response?.text?.trim() ?? ''
      if (!response || !rawText) {
        return null
      }

      // Guardrail deterministico de identidade: nunca permite vazamento de Gemini/Google/LLM
      let persistCid = response.cid
      let persistRid = response.rid
      let persistRcid = response.rcid

      if (hasForbiddenIdentityLeak(rawText)) {
        this.logger.warn(
          {
            platform: input.platform,
            conversationId: input.conversationId,
          },
          'Possivel vazamento de identidade interceptado -- solicitando reescrita em personagem'
        )

        const retryMetadata = response.cid
          ? [response.cid, response.rid ?? null, response.rcid ?? null]
          : null
        const corrected = await this.client.chatInSession({
          prompt: buildSpectroAiLeakRewritePrompt(turnMessage),
          metadata: retryMetadata,
          gemId,
          model: env.AI_GEMINI_MODEL || undefined,
        })

        const correctedText = corrected?.text?.trim() ?? ''
        if (
          corrected &&
          correctedText &&
          !hasForbiddenIdentityLeak(correctedText)
        ) {
          response = corrected
          rawText = correctedText
          persistCid = corrected.cid
          persistRid = corrected.rid
          persistRcid = corrected.rcid
        } else {
          rawText = buildSpectroAiIdentityFallback(trimmedMessage)
          // Nao avanca ponteiro de memoria com turno contaminado
          persistCid = existing?.externalCid ?? null
          persistRid = existing?.externalRid ?? null
          persistRcid = existing?.externalRcid ?? null
        }
      }

      const content =
        rawText.length > env.AI_MAX_RESPONSE_CHARS
          ? `${rawText.slice(0, env.AI_MAX_RESPONSE_CHARS - 3).trimEnd()}...`
          : rawText

      upsertAiChatSession({
        platform: input.platform,
        conversationId: input.conversationId,
        chatType: input.chatType,
        accountName,
        externalCid: persistCid,
        externalRid: persistRid,
        externalRcid: persistRcid,
      })

      return {
        content,
        accountName,
        cid: persistCid,
      }
    })
  }

  async resetChat(
    platform: ChatPlatform,
    conversationId: string
  ): Promise<number> {
    const lockKey = `${platform}:${conversationId}`
    return await this.withChatLock(lockKey, async () => {
      const cleared = clearAiChatSessionMemory(platform, conversationId)
      const activeAccount = this.client.getActiveAccountName()

      for (const entry of cleared) {
        if (entry.accountName === activeAccount && entry.externalCid) {
          await this.client.deleteRemoteChat(entry.externalCid)
        }
      }

      return cleared.length
    })
  }

  async cleanupExpiredSessions(
    ttlDays = env.AI_SESSION_TTL_DAYS
  ): Promise<SpectroAiCleanupSummary> {
    const expired = findExpiredAiChatSessions(ttlDays)
    if (expired.length === 0) {
      return { scanned: 0, cleaned: 0, remoteDeleted: 0 }
    }

    const activeAccount = this.client.getActiveAccountName()
    let cleaned = 0
    let remoteDeleted = 0

    for (const row of expired) {
      if (row.externalCid && row.accountName === activeAccount) {
        const deleted = await this.client.deleteRemoteChat(row.externalCid)
        if (deleted) remoteDeleted++
      }
      expireAiChatSessionRow(row.id)
      cleaned++
    }

    return {
      scanned: expired.length,
      cleaned,
      remoteDeleted,
    }
  }

  private async withChatLock<T>(
    key: string,
    fn: () => Promise<T>
  ): Promise<T> {
    const previous = this.chatLocks.get(key) ?? Promise.resolve()
    const current = previous.then(fn, fn)
    const tail = current.then(
      () => undefined,
      () => undefined
    )
    this.chatLocks.set(key, tail)

    try {
      return await current
    } finally {
      if (this.chatLocks.get(key) === tail) {
        this.chatLocks.delete(key)
      }
    }
  }
}
