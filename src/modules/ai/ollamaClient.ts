/**
 * Cliente da Ollama Cloud -- src/modules/ai/ollamaClient.ts
 *
 * Integracao com a API da Ollama (ollama.com), formato nativo Ollama
 * (POST /api/chat com resposta em NDJSON streaming).
 * Isolado do resto do bot: nenhum outro modulo fala com a rede diretamente.
 *
 * O cliente so faz chat. Nao possui ferramentas, nao grava nada em disco,
 * nao encadeia chamadas. Recebe uma mensagem do usuario e devolve uma resposta.
 */

import type { Logger } from 'pino'

import { env } from '../../config/env.js'

export interface OllamaChatResult {
  content: string
}

interface OllamaChatChunk {
  message?: { content?: string }
  done?: boolean
  error?: string
}

interface OllamaProClientOptions {
  logger: Logger
  apiKey?: string
  baseUrl?: string
  model?: string
  timeoutMs?: number
  maxTokens?: number
}

export class OllamaProClient {
  private readonly logger: Logger
  private readonly apiKey: string
  private readonly baseUrl: string
  private readonly model: string
  private readonly timeoutMs: number
  private readonly maxTokens: number

  constructor(options: OllamaProClientOptions) {
    this.logger = options.logger.child({ module: 'ollama-pro' })
    this.apiKey = options.apiKey ?? env.OLLAMA_PRO_API_KEY
    this.baseUrl = (options.baseUrl ?? env.OLLAMA_PRO_BASE_URL).replace(/\/$/, '')
    this.model = options.model ?? env.OLLAMA_PRO_MODEL
    this.timeoutMs = options.timeoutMs ?? env.OLLAMA_PRO_TIMEOUT_MS
    this.maxTokens = options.maxTokens ?? env.OLLAMA_PRO_MAX_TOKENS
  }

  /** Retorna true se a chave de API estiver configurada. */
  isConfigured(): boolean {
    return this.apiKey.length > 0
  }

  /**
   * Envia uma mensagem de usuario e devolve a resposta da IA.
   * Retorna null se o cliente nao estiver configurado ou se a chamada falhar.
   */
  async chat(
    userMessage: string,
    systemPrompt: string
  ): Promise<OllamaChatResult | null> {
    if (!this.isConfigured()) {
      this.logger.warn('Chamada chat() sem API key configurada -- ignorada')
      return null
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs)

    try {
      const res = await fetch(`${this.baseUrl}/chat`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          stream: true,
          options: { num_predict: this.maxTokens },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage },
          ],
        }),
      })

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        this.logger.error(
          { status: res.status, preview: text.slice(0, 200) },
          'Ollama retornou erro HTTP'
        )
        return null
      }

      if (!res.body) {
        this.logger.warn('Resposta da Ollama sem corpo')
        return null
      }

      // A Ollama responde com NDJSON streaming (uma linha JSON por chunk).
      // Concatenamos message.content de cada chunk ate done=true.
      const content = await this.readStreamingContent(res.body)

      if (!content) {
        this.logger.warn('Resposta da Ollama sem conteudo de mensagem')
        return null
      }

      return { content: content.trim() }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        this.logger.error(
          { timeoutMs: this.timeoutMs },
          'Timeout ao chamar Ollama'
        )
      } else {
        this.logger.error({ err }, 'Erro ao chamar Ollama')
      }
      return null
    } finally {
      clearTimeout(timeout)
    }
  }

  /**
   * Le o stream NDJSON da Ollama e concatena o conteudo das mensagens.
   * Cada linha e um JSON: { message: { content }, done, ... }.
   * Linhas com message.thinking sao ignoradas (so queremos a resposta final).
   */
  private async readStreamingContent(body: ReadableStream<Uint8Array>): Promise<string> {
    const reader = body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let content = ''

    for (;;) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) continue

        try {
          const chunk = JSON.parse(trimmed) as OllamaChatChunk
          if (chunk.error) {
            this.logger.error(
              { error: chunk.error },
              'Ollama retornou erro no stream'
            )
            return ''
          }
          if (chunk.message?.content) {
            content += chunk.message.content
          }
        } catch {
          this.logger.debug(
            { line: trimmed.slice(0, 100) },
            'Linha nao-JSON ignorada no stream da Ollama'
          )
        }
      }
    }

    // Processa linha restante no buffer
    const remaining = buffer.trim()
    if (remaining) {
      try {
        const chunk = JSON.parse(remaining) as OllamaChatChunk
        if (chunk.message?.content) content += chunk.message.content
      } catch {
        // ignora resto parcial
      }
    }

    return content
  }
}