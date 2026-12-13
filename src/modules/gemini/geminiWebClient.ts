/**
 * Cliente Gemini Web (Sessao Pessoal / NotebookLM) -- src/modules/gemini/geminiWebClient.ts
 *
 * Conecta a conta web do Google Gemini utilizando os cookies de sessao (__Secure-1PSID).
 * Permite conversa de texto, raciocinio profundo e geracao/download de imagens e videos.
 */

import { existsSync, mkdirSync, readFileSync, unlinkSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {
  Gemini,
  type GeneratedImage,
  type GeneratedVideo,
  type ModelOutput,
} from 'gemini-web-sdk'
import {
  getActiveGeminiAccount,
  getActiveGeminiAccountName,
  getGeminiCookies,
  hasGeminiSession,
  setActiveGeminiAccount,
  updateGeminiAccountGem,
} from './geminiSessionStore.js'

const SPECTRO_GEM_NAME = 'Spectro AI - Ruz Records'
const SPECTRO_GEM_DESCRIPTION =
  'Assistente oficial da gravadora Ruz Records para conversas no WhatsApp e Discord.'

export interface GeminiMediaItem {
  type: 'image' | 'video' | 'audio'
  url?: string
  title?: string
  getBuffer: () => Promise<Buffer>
}

export interface GeminiResponse {
  text: string
  thoughts?: string | null
  images: GeminiMediaItem[]
  videos: GeminiMediaItem[]
}

export interface GeminiSessionChatOptions {
  prompt: string
  metadata?: (string | null)[] | null
  gemId?: string | null
  model?: string
}

export interface GeminiSessionChatResult {
  text: string
  cid: string | null
  rid: string | null
  rcid: string | null
}

import axios from 'axios'

// Garante que certificados locais de antivirus (ex: Kaspersky) nao quebrem as chamadas HTTPS do Node
if (process.env.NODE_TLS_REJECT_UNAUTHORIZED === undefined) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
}

// Configura User-Agent compativel com navegador moderno para evitar bloqueios de bot
if (!axios.defaults.headers.common['User-Agent']) {
  axios.defaults.headers.common['User-Agent'] =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
}

export class GeminiWebClient {
  private client: Gemini | null = null
  private initialized = false
  private initPromise: Promise<boolean> | null = null
  private gemUnavailable = false
  private tempDir: string

  constructor() {
    this.tempDir = path.join(os.tmpdir(), 'spectro-gemini')
    if (!existsSync(this.tempDir)) {
      mkdirSync(this.tempDir, { recursive: true })
    }
  }

  /**
   * Verifica se ha credenciais configuradas localmente.
   */
  isConfigured(): boolean {
    return hasGeminiSession()
  }

  /**
   * Retorna o apelido da conta Gemini Web ativa no momento.
   */
  getActiveAccountName(): string {
    return getActiveGeminiAccountName()
  }

  /**
   * Troca a conta ativa em runtime e reinicia o cliente para reconectar com
   * os cookies da conta selecionada.
   */
  switchAccount(name: string): boolean {
    const switched = setActiveGeminiAccount(name)
    if (!switched) return false
    this.reset()
    return true
  }

  /**
   * Reseta a instancia interna (util quando os cookies ou a conta sao atualizados).
   */
  reset(): void {
    this.client = null
    this.initialized = false
    this.initPromise = null
    this.gemUnavailable = false
  }

  /**
   * Inicializa a conexao com o Gemini Web usando os cookies salvos.
   */
  async init(): Promise<boolean> {
    if (this.initialized && this.client) return true
    if (this.initPromise) return this.initPromise

    this.initPromise = (async () => {
      const session = getGeminiCookies()
      if (!session || !session.secure1PSID) {
        return false
      }

      try {
        const gemini = new Gemini({
          secure_1psid: session.secure1PSID,
          maxResponseHeaderSize: 1048576,
          autoClose: false,
          timeout: 180_000,
        })

        if (session.allCookies) {
          Object.assign(gemini.cookies, session.allCookies)
        }
        if (session.secure1PSIDTS) {
          gemini.cookies['__Secure-1PSIDTS'] = session.secure1PSIDTS
        }
        if (session.secure1PSIDCC) {
          gemini.cookies['__Secure-1PSIDCC'] = session.secure1PSIDCC
        }

        await gemini.init()
        this.client = gemini
        this.initialized = true
        return true
      } catch {
        this.client = null
        this.initialized = false
        return false
      } finally {
        this.initPromise = null
      }
    })()

    return this.initPromise
  }

  /**
   * Envia um prompt para o Gemini Web e retorna o texto e quaisquer midias geradas.
   */
  async generate(prompt: string): Promise<GeminiResponse | null> {
    const ready = await this.init()
    if (!ready || !this.client) {
      return null
    }

    try {
      const output: ModelOutput = await this.client.ask(prompt)

      const images: GeminiMediaItem[] = []
      const videos: GeminiMediaItem[] = []

      // Processa imagens geradas
      if (output.images && output.images.length > 0) {
        for (const [idx, img] of output.images.entries()) {
          const genImg = img as GeneratedImage
          images.push({
            type: 'image',
            url: genImg.url,
            title: genImg.title,
            getBuffer: async () => {
              try {
                if (typeof genImg.save === 'function') {
                  const filename = `gemini-img-${Date.now()}-${idx}.png`
                  const savedPath = await genImg.save({
                    path: this.tempDir,
                    filename,
                  })
                  const buf = readFileSync(savedPath)
                  try {
                    unlinkSync(savedPath)
                  } catch {}
                  return buf
                }
              } catch {
                // Fallback para fetch direto da URL
              }

              if (genImg.url) {
                const res = await fetch(genImg.url)
                const arrayBuf = await res.arrayBuffer()
                return Buffer.from(arrayBuf)
              }
              throw new Error('Falha ao obter buffer da imagem gerada')
            },
          })
        }
      }

      // Processa videos gerados
      if (output.videos && output.videos.length > 0) {
        for (const [idx, vid] of output.videos.entries()) {
          const genVid = vid as GeneratedVideo
          videos.push({
            type: 'video',
            url: genVid.url,
            title: genVid.title,
            getBuffer: async () => {
              if (typeof genVid.save === 'function') {
                const filename = `gemini-vid-${Date.now()}-${idx}.mp4`
                const res = await genVid.save({
                  savePath: this.tempDir,
                  filename,
                })
                const savedPath = res.video
                const buf = readFileSync(savedPath)
                try {
                  unlinkSync(savedPath)
                } catch {}
                return buf
              }

              if (genVid.url) {
                const res = await fetch(genVid.url)
                const arrayBuf = await res.arrayBuffer()
                return Buffer.from(arrayBuf)
              }
              throw new Error('Falha ao obter buffer do video gerado')
            },
          })
        }
      }

      return {
        text: output.text || '',
        thoughts: output.thoughts,
        images,
        videos,
      }
    } catch {
      return null
    }
  }

  /**
   * Garante a existencia de um Gem dedicado da Spectro AI na conta ativa,
   * atualizando seu prompt automaticamente quando a base de conhecimento muda.
   * Retorna null caso a conta nao suporte Gems (permitindo fallback por prompt).
   */
  async ensureSpectroGem(
    promptText: string,
    promptHash: string
  ): Promise<string | null> {
    if (this.gemUnavailable) return null

    const active = getActiveGeminiAccount()
    if (!active) return null

    if (active.gemId && active.gemPromptHash === promptHash) {
      return active.gemId
    }

    const ready = await this.init()
    if (!ready || !this.client) return null

    try {
      const gems = await this.client.gems()
      const existing = gems.find(
        (g) => !g.predefined && g.name === SPECTRO_GEM_NAME
      )

      let gemId: string
      if (existing) {
        const updated = await this.client.setGem({
          gem: existing.id,
          name: SPECTRO_GEM_NAME,
          prompt: promptText,
          description: SPECTRO_GEM_DESCRIPTION,
        })
        gemId = updated.id
      } else {
        const created = await this.client.addGem({
          name: SPECTRO_GEM_NAME,
          prompt: promptText,
          description: SPECTRO_GEM_DESCRIPTION,
        })
        gemId = created.id
      }

      updateGeminiAccountGem(active.name, gemId, promptHash)
      return gemId
    } catch {
      this.gemUnavailable = true
      return null
    }
  }

  /**
   * Executa um turno de conversa em uma sessao isolada no Gemini Web,
   * retomando o ponteiro (cid/rid/rcid) quando fornecido.
   */
  async chatInSession(
    options: GeminiSessionChatOptions
  ): Promise<GeminiSessionChatResult | null> {
    const ready = await this.init()
    if (!ready || !this.client) return null

    try {
      const chat = this.client.newChat({
        gem: options.gemId ?? null,
        metadata: options.metadata ?? null,
        ...(options.model ? { model: options.model } : {}),
      })
      const output = await chat.generateContent({ prompt: options.prompt })

      return {
        text: output.text || '',
        cid: chat.cid || output.cid || null,
        rid: chat.rid || output.rid || null,
        rcid: chat.rcid || output.rcid || null,
      }
    } catch {
      return null
    }
  }

  /**
   * Apaga uma conversa remota do historico do Gemini Web.
   */
  async deleteRemoteChat(cid: string): Promise<boolean> {
    if (!cid) return false
    const ready = await this.init()
    if (!ready || !this.client) return false

    try {
      await this.client.deleteChat(cid)
      return true
    } catch {
      return false
    }
  }
}

export const defaultGeminiWebClient = new GeminiWebClient()
