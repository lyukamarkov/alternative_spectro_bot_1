import { describe, expect, it } from 'vitest'

import { normalizeDiscordTextForWhatsApp } from './discordText.js'

describe('normalizeDiscordTextForWhatsApp', () => {
  it('converts Discord markdown and raw mentions to WhatsApp-friendly text', () => {
    expect(
      normalizeDiscordTextForWhatsApp(
        '**Rules**\r\nTalk to <@123456789012345678> in <#987654321098765432>.'
      )
    ).toBe('*Rules*\nTalk to @123456789012345678 in #987654321098765432.')
  })
})
