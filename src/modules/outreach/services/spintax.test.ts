import { describe, expect, it } from 'vitest'

import { resolveSpintax } from './spintax.js'

describe('resolveSpintax', () => {
  it('picks variations deterministically using pickIndex while preserving newlines and formatting', () => {
    const template = '{Olá|Oi|E aí}!\nConfira *novidades* em {https://a.com|https://b.com}\n🔥'

    expect(resolveSpintax(template, () => 0)).toBe(
      'Olá!\nConfira *novidades* em https://a.com\n🔥'
    )
    expect(resolveSpintax(template, (len) => len - 1)).toBe(
      'E aí!\nConfira *novidades* em https://b.com\n🔥'
    )
  })

  it('supports nested spintax groups', () => {
    const template = '{Bom {dia|tarde}|Boa noite}!'
    expect(resolveSpintax(template, () => 0)).toBe('Bom dia!')
    expect(resolveSpintax(template, () => 1)).toBe('Boa noite!')
  })

  it('leaves plain braces without pipe untouched', () => {
    const template = 'Texto com {chaves} normais e\nquebra de linha.'
    expect(resolveSpintax(template)).toBe(template)
  })
})
