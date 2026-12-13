import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadMentionAliasModules() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5500000000000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  return await import('./mentionAliases.js')
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('mention aliases', () => {
  it('renders role, user and channel aliases into Discord mentions', async () => {
    const { renderMentionAliasesForDiscord, upsertMentionAlias } =
      await loadMentionAliasModules()

    upsertMentionAlias({
      kind: 'role',
      alias: 'Founder',
      targetId: '100000000000000001',
      updatedBy: '5500000000000',
    })
    upsertMentionAlias({
      kind: 'role',
      alias: 'Moderator',
      targetId: '100000000000000002',
      updatedBy: '5500000000000',
    })
    upsertMentionAlias({
      kind: 'channel',
      alias: 'guide-rules',
      targetId: '100000000000000003',
      updatedBy: '5500000000000',
    })

    expect(
      renderMentionAliasesForDiscord(
        'Tag @Moderator or @Founder in #guide-rules.'
      )
    ).toBe(
      'Tag <@&100000000000000002> or <@&100000000000000001> in <#100000000000000003>.'
    )
  })

  it('does not rewrite mentions that are already raw Discord mentions', async () => {
    const { renderMentionAliasesForDiscord, upsertMentionAlias } =
      await loadMentionAliasModules()

    upsertMentionAlias({
      kind: 'role',
      alias: 'Founder',
      targetId: '100000000000000001',
      updatedBy: '5500000000000',
    })

    expect(renderMentionAliasesForDiscord('<@&100000000000000001>')).toBe(
      '<@&100000000000000001>'
    )
  })
})
