import type { ChatPlatform } from './commands.js'

export function formatForPlatform(
  text: string,
  platform: ChatPlatform
): string {
  if (platform === 'whatsapp') return text
  return text.replace(
    /(?<!\*)\*(?![\s*])([^*\n]+?)(?<![\s*])\*(?!\*)/g,
    '**$1**'
  )
}

export function splitDiscordMessage(text: string, maxLength = 1900): string[] {
  if (text.length <= maxLength) return [text]

  const chunks: string[] = []
  let current = ''

  for (const line of text.split('\n')) {
    const next = current ? `${current}\n${line}` : line
    if (next.length <= maxLength) {
      current = next
      continue
    }

    if (current) chunks.push(current)

    if (line.length <= maxLength) {
      current = line
      continue
    }

    for (let start = 0; start < line.length; start += maxLength) {
      chunks.push(line.slice(start, start + maxLength))
    }
    current = ''
  }

  if (current) chunks.push(current)
  return chunks
}
