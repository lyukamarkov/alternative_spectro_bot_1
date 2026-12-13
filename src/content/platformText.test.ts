import { afterEach, describe, expect, it, vi } from 'vitest'

import { formatOperationalTextForPlatform } from './platformText.js'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('platform operational text', () => {
  it('keeps WhatsApp group wording unchanged', () => {
    expect(
      formatOperationalTextForPlatform('Bot ativado neste grupo.', 'whatsapp')
    ).toBe('Bot ativado neste grupo.')
  })

  it('uses chat wording for Discord operational feedback', () => {
    expect(
      formatOperationalTextForPlatform('Bot ativado neste grupo.', 'discord')
    ).toBe('Bot ativado neste chat.')
    expect(
      formatOperationalTextForPlatform(
        'Bot activated in this group.',
        'discord'
      )
    ).toBe('Bot activated in this chat.')
    expect(
      formatOperationalTextForPlatform('Bot activado en este grupo.', 'discord')
    ).toBe('Bot activado en este chat.')
  })

  it('does not rename the literal group command in Discord help', async () => {
    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'test')
    vi.stubEnv('BOT_OWNERS', '5500000000000')
    vi.stubEnv('BOT_PREFIX', '!')
    vi.stubEnv('PAIRING_METHOD', 'qr')
    vi.stubEnv('DISCORD_ENABLED', 'false')

    const { CONTENT } = await import('./index.js')
    const rendered = formatOperationalTextForPlatform(
      CONTENT.br.adminHelp,
      'discord'
    )

    expect(rendered).toContain('!group on/off')
    expect(rendered).toContain('neste chat')
  })
})
