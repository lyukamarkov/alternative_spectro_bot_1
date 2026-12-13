import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadProviderModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5500000000000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const [{ getContentText }, { upsertContentItem }] = await Promise.all([
    import('./provider.js'),
    import('./store.js'),
  ])

  return { getContentText, upsertContentItem }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('content provider', () => {
  it('falls back to static content when no dynamic snapshot exists', async () => {
    const { getContentText } = await loadProviderModules()

    expect(getContentText('rules', 'br', 'whatsapp')).toContain('Ruz Records')
  })

  it('returns platform-specific dynamic content when a snapshot exists', async () => {
    const { getContentText, upsertContentItem } = await loadProviderModules()

    upsertContentItem({
      key: 'labelrules',
      language: 'br',
      text: '*Regras* limpas para WhatsApp\n#label-rules',
      discordText: '**Regras** no Discord\n<#123456789012345678>',
      sourceGuildId: '111111111111111111',
      sourceChannelId: '222222222222222222',
      sourceMessageId: '333333333333333333',
      updatedBy: '444444444444444444',
    })

    expect(getContentText('labelrules', 'br', 'whatsapp')).toBe(
      '*Regras* limpas para WhatsApp\n#label-rules'
    )
    expect(getContentText('labelrules', 'br', 'discord')).toBe(
      '**Regras** no Discord\n<#123456789012345678>'
    )
  })
})
