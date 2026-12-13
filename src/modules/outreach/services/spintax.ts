/**
 * Parser leve de spintax -- src/modules/outreach/services/spintax.ts
 *
 * Resolve grupos `{op1|op2|op3}` (inclusive aninhados) escolhendo uma variante
 * aleatoria por envio, preservando quebras de linha, emojis, links e markdown.
 * Chaves sem `|` (ex: `{texto}`) permanecem intactas.
 */

import { randomInt } from 'node:crypto'

const INNERMOST_SPINTAX_REGEX = /\{([^{}]*\|[^{}]*)\}/g

export function resolveSpintax(
  template: string,
  pickIndex: (length: number) => number = (length) => randomInt(0, length)
): string {
  if (!template.includes('{') || !template.includes('|')) {
    return template
  }

  let current = template
  let iterations = 0
  const maxIterations = 20

  while (iterations < maxIterations) {
    let changed = false
    current = current.replace(INNERMOST_SPINTAX_REGEX, (_full, body: string) => {
      changed = true
      const options = body.split('|')
      const index = pickIndex(options.length)
      const boundedIndex = Math.max(0, Math.min(options.length - 1, index))
      return options[boundedIndex] ?? ''
    })
    if (!changed) break
    iterations += 1
  }

  return current
}
