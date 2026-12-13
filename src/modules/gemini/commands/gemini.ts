/**
 * Comando !gemini -- src/modules/gemini/commands/gemini.ts
 *
 * Conecta com a conta pessoal do Gemini Web / NotebookLM.
 * Permite interacao em texto, geracao de imagens e videos diretamente
 * pelo WhatsApp e Discord, baixando e enviando as midias geradas.
 *
 * Subcomandos:
 *   !gemini <prompt>             -- Pergunta qualquer coisa ou solicita criacao
 *   !gemini img <prompt>         -- Solicita a criacao de imagem
 *   !gemini video <prompt>       -- Solicita a criacao de video
 *   !gemini cookie <psid> [psidts] -- Atualiza os cookies da sessao (apenas donos)
 *   !gemini status               -- Verifica o status da conexao com a conta
 */

import { env } from '../../../config/env.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext, CommandHandler } from '../../../core/commands.js'
import { setGeminiCookies } from '../geminiSessionStore.js'
import { defaultGeminiWebClient, type GeminiWebClient } from '../geminiWebClient.js'

class GeminiRateLimiter {
  private readonly counts = new Map<
    string,
    { count: number; windowStart: number }
  >()
  private readonly maxPerMin: number

  constructor(maxPerMin: number) {
    this.maxPerMin = maxPerMin
  }

  isBlocked(key: string): boolean {
    const now = Date.now()
    const entry = this.counts.get(key)
    if (!entry || now - entry.windowStart > 60_000) {
      this.counts.set(key, { count: 1, windowStart: now })
      return false
    }
    if (entry.count >= this.maxPerMin) return true
    entry.count++
    return false
  }
}

const geminiRateLimiter = new GeminiRateLimiter(5)

export function createGeminiCommand(
  client: GeminiWebClient = defaultGeminiWebClient
): CommandHandler {
  return async (ctx: CommandContext) => {
    const rawArgs = ctx.args
    const sub = rawArgs[0]?.toLowerCase()

    // 1. Subcomando: status
    if (!sub || sub === 'status') {
      if (!client.isConfigured()) {
        const msg =
          ctx.lang === 'br'
            ? `*Gemini Web - Status: DESCONECTADO*\n\n` +
              `Nenhum cookie de sessão foi configurado ainda.\n` +
              `Para conectar sua conta do Gemini Web / NotebookLM, envie:\n` +
              `*${env.BOT_PREFIX}gemini cookie <__Secure-1PSID>*`
            : `*Gemini Web - Status: DISCONNECTED*\n\n` +
              `No session cookie configured yet. Use ${env.BOT_PREFIX}gemini cookie <__Secure-1PSID>`
        ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
        return
      }

      ctx.reply(
        formatOperationalTextForPlatform(
          ctx.lang === 'br'
            ? '🔍 Verificando conexão com o Gemini Web...'
            : '🔍 Checking Gemini Web connection...',
          ctx.platform
        )
      )

      const ready = await client.init()
      const statusMsg = ready
        ? ctx.lang === 'br'
          ? `*Gemini Web - Status: CONECTADO* ✅\nSua conta do Gemini Web está ativa e pronta para gerar textos, imagens e vídeos.`
          : `*Gemini Web - Status: CONNECTED* ✅\nYour Gemini Web account is active and ready.`
        : ctx.lang === 'br'
          ? `*Gemini Web - Status: SESSÃO EXPIRADA* ⚠️\nOs cookies configurados não foram aceitos pela Google. Atualize com:\n*${env.BOT_PREFIX}gemini cookie <novo_cookie>*`
          : `*Gemini Web - Status: SESSION EXPIRED* ⚠️\nPlease update your cookie with ${env.BOT_PREFIX}gemini cookie <new_cookie>`

      ctx.reply(formatOperationalTextForPlatform(statusMsg, ctx.platform))
      return
    }

    // 2. Subcomando: cookie (apenas donos)
    if (sub === 'cookie' || sub === 'auth') {
      if (!ctx.isOwner) {
        ctx.reply(
          formatOperationalTextForPlatform(
            ctx.lang === 'br'
              ? 'Apenas donos do bot podem atualizar os cookies de autenticação do Gemini.'
              : 'Only bot owners can update Gemini authentication cookies.',
            ctx.platform
          )
        )
        return
      }

      const psid = rawArgs[1]?.trim()
      const psidts = rawArgs[2]?.trim()

      if (!psid) {
        ctx.reply(
          formatOperationalTextForPlatform(
            `Uso: ${env.BOT_PREFIX}gemini cookie <__Secure-1PSID> [__Secure-1PSIDTS]`,
            ctx.platform
          )
        )
        return
      }

      setGeminiCookies({ secure1PSID: psid, secure1PSIDTS: psidts })
      client.reset()

      ctx.reply(
        formatOperationalTextForPlatform(
          ctx.lang === 'br'
            ? `✅ *Cookies do Gemini Web salvos com sucesso!*\n` +
                `Os dados foram armazenados de forma portátil em data/gemini-session.json.\n` +
                `Testando conexão... Envie *${env.BOT_PREFIX}gemini status* para confirmar.`
            : `✅ *Gemini Web cookies saved successfully!*\nStored portably in data/gemini-session.json.`,
          ctx.platform
        )
      )
      return
    }

    // 3. Checagem de configuracao
    if (!client.isConfigured()) {
      ctx.reply(
        formatOperationalTextForPlatform(
          ctx.lang === 'br'
            ? `⚠️ O Gemini Web ainda não foi configurado.\n` +
                `Um dono do bot precisa configurar o cookie via *${env.BOT_PREFIX}gemini cookie <__Secure-1PSID>*`
            : `⚠️ Gemini Web is not configured yet.`,
          ctx.platform
        )
      )
      return
    }

    // 4. Rate Limiting
    const rateLimitKey = `${ctx.platform}:${ctx.senderId}`
    if (geminiRateLimiter.isBlocked(rateLimitKey)) {
      ctx.reply(
        formatOperationalTextForPlatform(
          ctx.lang === 'br'
            ? '⏳ Você está enviando mensagens muito rápido. Aguarde um minuto.'
            : '⏳ Rate limit reached. Please wait a minute.',
          ctx.platform
        )
      )
      return
    }

    // 5. Preparar prompt
    let prompt: string
    let isExplicitImage = false
    let isExplicitVideo = false

    if (sub === 'img' || sub === 'image' || sub === 'imagem') {
      isExplicitImage = true
      const userPrompt = rawArgs.slice(1).join(' ').trim()
      if (!userPrompt) {
        ctx.reply(`Uso: ${env.BOT_PREFIX}gemini img <descrição da imagem>`)
        return
      }
      prompt = `Crie uma imagem de: ${userPrompt}`
    } else if (sub === 'video' || sub === 'vid') {
      isExplicitVideo = true
      const userPrompt = rawArgs.slice(1).join(' ').trim()
      if (!userPrompt) {
        ctx.reply(`Uso: ${env.BOT_PREFIX}gemini video <descrição do vídeo>`)
        return
      }
      prompt = `Gere um vídeo curto de: ${userPrompt}`
    } else {
      prompt = rawArgs.join(' ').trim()
    }

    if (isExplicitVideo) {
      ctx.reply(
        formatOperationalTextForPlatform(
          ctx.lang === 'br'
            ? '⏳ Solicitando geração de vídeo ao Gemini Web... Aguarde alguns instantes enquanto o vídeo é renderizado.'
            : '⏳ Requesting video generation from Gemini Web... Please wait while it renders.',
          ctx.platform
        )
      )
    }

    try {
      const response = await client.generate(prompt)
      if (!response) {
        ctx.reply(
          formatOperationalTextForPlatform(
            ctx.lang === 'br'
              ? '❌ Não foi possível obter resposta do Gemini Web. Verifique se a sessão expirou enviando !gemini status.'
              : '❌ Unable to get response from Gemini Web. Check status with !gemini status.',
            ctx.platform
          )
        )
        return
      }

      // Se gerou imagens
      if (response.images.length > 0 && ctx.replyMedia) {
        let sentAny = false
        for (const img of response.images) {
          try {
            const buf = await img.getBuffer()
            await ctx.replyMedia({
              type: 'image',
              buffer: buf,
              caption: response.text || img.title || 'Imagem gerada por Gemini',
            })
            sentAny = true
          } catch {
            // Continua
          }
        }
        if (sentAny) return
      }

      // Se gerou videos
      if (response.videos.length > 0 && ctx.replyMedia) {
        let sentAny = false
        for (const vid of response.videos) {
          try {
            const buf = await vid.getBuffer()
            await ctx.replyMedia({
              type: 'video',
              buffer: buf,
              caption: response.text || vid.title || 'Vídeo gerado por Gemini',
            })
            sentAny = true
          } catch {
            // Continua
          }
        }
        if (sentAny) return
      }

      // Resposta padrao em texto
      if (response.text && response.text.trim().length > 0) {
        ctx.reply(formatOperationalTextForPlatform(response.text, ctx.platform))
      } else if (isExplicitImage) {
        ctx.reply(
          formatOperationalTextForPlatform(
            ctx.lang === 'br'
              ? 'Não foi possível gerar a imagem solicitada nesta rodada.'
              : 'Could not generate the requested image in this turn.',
            ctx.platform
          )
        )
      } else {
        ctx.reply(
          formatOperationalTextForPlatform(
            ctx.lang === 'br'
              ? 'O Gemini processou a solicitação mas não retornou conteúdo legível.'
              : 'Gemini processed the request with no text output.',
            ctx.platform
          )
        )
      }
    } catch {
      ctx.reply(
        formatOperationalTextForPlatform(
          ctx.lang === 'br'
            ? '❌ Ocorreu um erro ao comunicar com o Gemini Web.'
            : '❌ An error occurred while communicating with Gemini Web.',
          ctx.platform
        )
      )
    }
  }
}
