import { describe, expect, it, vi } from 'vitest'

function collectStrings(
  value: unknown,
  path: string
): Array<{ path: string; text: string }> {
  if (typeof value === 'string') return [{ path, text: value }]
  if (!value || typeof value !== 'object') return []

  return Object.entries(value).flatMap(([key, child]) =>
    collectStrings(child, `${path}.${key}`)
  )
}

describe('content visual formatting', () => {
  it('keeps dash separators padded in rendered bot texts', async () => {
    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'test')
    vi.stubEnv('BOT_OWNERS', '5500000000000')
    vi.stubEnv('BOT_PREFIX', '!')
    vi.stubEnv('PAIRING_METHOD', 'qr')
    vi.stubEnv('DISCORD_ENABLED', 'false')

    const { CONTENT, START } = await import('./index.js')
    const entries = [
      { path: 'START', text: START },
      ...collectStrings(CONTENT, 'CONTENT'),
    ]

    const badLines = entries.flatMap(({ path, text }) =>
      text.split('\n').flatMap((line, index) => {
        const missingSpaceAfterDash = /\s-[^\s-]/u.test(line)
        const missingSpaceBeforeDash = /[\p{L}\d]-\s/u.test(line)

        return missingSpaceAfterDash || missingSpaceBeforeDash
          ? [`${path}:${index + 1}: ${line}`]
          : []
      })
    )

    expect(badLines).toEqual([])
  })

  it('renders visual command references with the configured prefix', async () => {
    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'test')
    vi.stubEnv('BOT_OWNERS', '5500000000000')
    vi.stubEnv('BOT_PREFIX', '!')
    vi.stubEnv('PAIRING_METHOD', 'qr')
    vi.stubEnv('DISCORD_ENABLED', 'false')

    const { CONTENT, START } = await import('./index.js')
    const entries = [
      { path: 'START', text: START },
      ...collectStrings(CONTENT, 'CONTENT'),
    ]
    const commandNames = [
      'about',
      'addartist',
      'addrelease',
      'channel',
      'clearreleases',
      'delartist',
      'delrelease',
      'group',
      'help',
      'labelrules',
      'leaderboard',
      'levels',
      'links',
      'menu',
      'ping',
      'playlist',
      'promo',
      'rank',
      'ranking',
      'releases',
      'roles',
      'rules',
      'welcome',
    ]
    const slashCommand = new RegExp(
      `(^|\\s)/(?:${commandNames.join('|')})(?=\\s|\\b)`,
      'u'
    )

    const badLines = entries.flatMap(({ path, text }) =>
      text.split('\n').flatMap((line, index) => {
        if (line.includes('://')) return []

        return slashCommand.test(line) ? [`${path}:${index + 1}: ${line}`] : []
      })
    )

    expect(badLines).toEqual([])
  })

  it('does not promise behind-the-scenes content in YouTube promo messages', async () => {
    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'test')
    vi.stubEnv('BOT_OWNERS', '5500000000000')
    vi.stubEnv('BOT_PREFIX', '!')
    vi.stubEnv('PAIRING_METHOD', 'qr')
    vi.stubEnv('DISCORD_ENABLED', 'false')

    const { CONTENT } = await import('./index.js')
    const youtubePromos = [
      CONTENT.us.promoMessages.youtube_ruz,
      CONTENT.es.promoMessages.youtube_ruz,
      CONTENT.br.promoMessages.youtube_ruz,
    ].join('\n')

    expect(youtubePromos).not.toMatch(
      /behind-the-scenes|bastidores|detrás de cámaras/iu
    )
  })
})
