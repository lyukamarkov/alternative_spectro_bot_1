import { describe, expect, it } from 'vitest'

import { formatForPlatform } from './messageFormat.js'

describe('formatForPlatform', () => {
  it('converts WhatsApp bold to Discord bold', () => {
    expect(formatForPlatform('*Rules*', 'discord')).toBe('**Rules**')
  })

  it('does not rewrite Discord bold that is already formatted', () => {
    expect(formatForPlatform('**Rules**', 'discord')).toBe('**Rules**')
  })
})
