import { describe, expect, it, vi } from 'vitest'
import type { CommandContext, MediaPayload } from '../../../core/commands.js'
import { createGeminiCommand } from './gemini.js'
import type { GeminiWebClient, GeminiResponse } from '../geminiWebClient.js'

function createMockContext(overrides: Partial<CommandContext> = {}): {
  ctx: CommandContext
  replies: string[]
  mediaReplies: MediaPayload[]
} {
  const replies: string[] = []
  const mediaReplies: MediaPayload[] = []

  const ctx: CommandContext = {
    platform: 'whatsapp',
    conversationId: '120363000000000000@g.us',
    senderId: '5511999990000@s.whatsapp.net',
    groupJid: '120363000000000000@g.us',
    senderJid: '5511999990000@s.whatsapp.net',
    text: '!gemini',
    command: 'gemini',
    args: [],
    isOwner: false,
    isBotAdmin: false,
    lang: 'br',
    reply: (msg: string) => {
      replies.push(msg)
    },
    replyMedia: async (media: MediaPayload) => {
      mediaReplies.push(media)
      return true
    },
    ...overrides,
  }

  return { ctx, replies, mediaReplies }
}

describe('gemini command', () => {
  it('mostra status desconectado quando nao ha cookies configurados', async () => {
    const mockClient = {
      isConfigured: () => false,
      init: vi.fn(),
      generate: vi.fn(),
      reset: vi.fn(),
    } as unknown as GeminiWebClient

    const { ctx, replies } = createMockContext({ args: ['status'] })
    const handler = createGeminiCommand(mockClient)
    await handler(ctx)

    expect(replies[0]).toContain('DESCONECTADO')
  })

  it('bloqueia atualizacao de cookies para usuarios que nao sao donos', async () => {
    const mockClient = {
      isConfigured: () => true,
      init: vi.fn(),
      generate: vi.fn(),
      reset: vi.fn(),
    } as unknown as GeminiWebClient

    const { ctx, replies } = createMockContext({
      args: ['cookie', 'some-cookie'],
      isOwner: false,
    })
    const handler = createGeminiCommand(mockClient)
    await handler(ctx)

    expect(replies[0]).toContain('Apenas donos')
  })

  it('permite que donos salvem cookies', async () => {
    const mockClient = {
      isConfigured: () => true,
      init: vi.fn(),
      generate: vi.fn(),
      reset: vi.fn(),
    } as unknown as GeminiWebClient

    const { ctx, replies } = createMockContext({
      args: ['cookie', 'valid-test-cookie-123'],
      isOwner: true,
    })
    const handler = createGeminiCommand(mockClient)
    await handler(ctx)

    expect(replies[0]).toContain('Cookies do Gemini Web salvos com sucesso')
  })

  it('responde texto normalmente quando recebe um prompt', async () => {
    const mockResponse: GeminiResponse = {
      text: 'Olá! Sou o Gemini.',
      images: [],
      videos: [],
    }

    const mockClient = {
      isConfigured: () => true,
      init: vi.fn().mockResolvedValue(true),
      generate: vi.fn().mockResolvedValue(mockResponse),
      reset: vi.fn(),
    } as unknown as GeminiWebClient

    const { ctx, replies } = createMockContext({
      args: ['quem', 'é', 'você?'],
    })
    const handler = createGeminiCommand(mockClient)
    await handler(ctx)

    expect(replies[0]).toBe('Olá! Sou o Gemini.')
  })

  it('envia imagem via replyMedia quando o Gemini retorna imagem gerada', async () => {
    const fakeImageBuffer = Buffer.from('fake-image-data')
    const mockResponse: GeminiResponse = {
      text: 'Aqui está sua imagem!',
      images: [
        {
          type: 'image',
          url: 'https://example.com/image.png',
          title: 'Arte Ruz',
          getBuffer: async () => fakeImageBuffer,
        },
      ],
      videos: [],
    }

    const mockClient = {
      isConfigured: () => true,
      init: vi.fn().mockResolvedValue(true),
      generate: vi.fn().mockResolvedValue(mockResponse),
      reset: vi.fn(),
    } as unknown as GeminiWebClient

    const { ctx, mediaReplies } = createMockContext({
      args: ['img', 'capa de funk futurista'],
    })
    const handler = createGeminiCommand(mockClient)
    await handler(ctx)

    expect(mediaReplies.length).toBe(1)
    expect(mediaReplies[0]?.type).toBe('image')
    expect(mediaReplies[0]?.buffer).toEqual(fakeImageBuffer)
    expect(mediaReplies[0]?.caption).toBe('Aqui está sua imagem!')
  })
})
