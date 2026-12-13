import { afterEach, describe, expect, it, vi } from 'vitest'
import pino from 'pino'

async function loadOllamaClientModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5500000000000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  return await import('./ollamaClient.js')
}

const silentLogger = pino({ level: 'silent' })

function ndjsonStream(chunks: Array<Record<string, unknown>>): ReadableStream<Uint8Array> {
  const text = chunks.map((c) => JSON.stringify(c)).join('\n') + '\n'
  const encoder = new TextEncoder()
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(text))
      controller.close()
    },
  })
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('OllamaProClient', () => {
  it('isConfigured() is false when API key is empty', async () => {
    const { OllamaProClient } = await loadOllamaClientModules()
    const client = new OllamaProClient({
      logger: silentLogger,
      apiKey: '',
    })
    expect(client.isConfigured()).toBe(false)
  })

  it('isConfigured() is true when API key is set', async () => {
    const { OllamaProClient } = await loadOllamaClientModules()
    const client = new OllamaProClient({
      logger: silentLogger,
      apiKey: 'sk-test',
    })
    expect(client.isConfigured()).toBe(true)
  })

  it('chat() returns null when not configured', async () => {
    const { OllamaProClient } = await loadOllamaClientModules()
    const client = new OllamaProClient({
      logger: silentLogger,
      apiKey: '',
    })
    const result = await client.chat('oi', 'system')
    expect(result).toBeNull()
  })

  it('chat() concatenates NDJSON streaming chunks into a single content', async () => {
    const { OllamaProClient } = await loadOllamaClientModules()

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(
          ndjsonStream([
            { message: { content: 'Ola' } },
            { message: { content: '!' } },
            { message: { content: '' }, done: true },
          ]),
          { status: 200, headers: { 'Content-Type': 'application/x-ndjson' } }
        ) as Response
      )

    const client = new OllamaProClient({
      logger: silentLogger,
      apiKey: 'sk-test',
      baseUrl: 'https://example.test/api',
      model: 'gpt-oss:20b',
      timeoutMs: 5000,
      maxTokens: 100,
    })

    const result = await client.chat('oi', 'system')
    expect(result?.content).toBe('Ola!')

    const callArgs = fetchSpy.mock.calls[0]
    expect(callArgs?.[0]).toBe('https://example.test/api/chat')

    fetchSpy.mockRestore()
  })

  it('chat() ignores thinking field and keeps only message.content', async () => {
    const { OllamaProClient } = await loadOllamaClientModules()

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(
          ndjsonStream([
            { message: { content: '', thinking: 'User' } },
            { message: { content: '', thinking: ':' } },
            { message: { content: 'Hello' } },
            { message: { content: '.' } },
            { message: { content: '' }, done: true },
          ]),
          { status: 200 }
        ) as Response
      )

    const client = new OllamaProClient({
      logger: silentLogger,
      apiKey: 'sk-test',
    })

    const result = await client.chat('oi', 'system')
    expect(result?.content).toBe('Hello.')

    fetchSpy.mockRestore()
  })

  it('chat() returns null on HTTP error', async () => {
    const { OllamaProClient } = await loadOllamaClientModules()

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response('{"error":"bad"}', { status: 500 }) as Response
      )

    const client = new OllamaProClient({
      logger: silentLogger,
      apiKey: 'sk-test',
    })

    const result = await client.chat('oi', 'system')
    expect(result).toBeNull()
    fetchSpy.mockRestore()
  })

  it('chat() returns null when stream contains an error chunk', async () => {
    const { OllamaProClient } = await loadOllamaClientModules()

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(
          ndjsonStream([{ error: "model 'foo' not found" }]),
          { status: 200 }
        ) as Response
      )

    const client = new OllamaProClient({
      logger: silentLogger,
      apiKey: 'sk-test',
    })

    const result = await client.chat('oi', 'system')
    expect(result).toBeNull()
    fetchSpy.mockRestore()
  })
})