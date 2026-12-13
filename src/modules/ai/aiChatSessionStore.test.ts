import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadSessionStore() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5511999990000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  return await import('./aiChatSessionStore.js')
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('aiChatSessionStore', () => {
  it('mantem sessoes separadas para grupo 1, grupo 2, PV e contas diferentes', async () => {
    const store = await loadSessionStore()

    store.upsertAiChatSession({
      platform: 'whatsapp',
      conversationId: '111@g.us',
      chatType: 'group',
      accountName: 'principal',
      externalCid: 'cid-g1',
      externalRid: 'rid-g1',
      externalRcid: 'rcid-g1',
    })

    store.upsertAiChatSession({
      platform: 'whatsapp',
      conversationId: '222@g.us',
      chatType: 'group',
      accountName: 'principal',
      externalCid: 'cid-g2',
      externalRid: 'rid-g2',
      externalRcid: 'rcid-g2',
    })

    store.upsertAiChatSession({
      platform: 'whatsapp',
      conversationId: '5511888887777@s.whatsapp.net',
      chatType: 'dm',
      accountName: 'principal',
      externalCid: 'cid-dm',
      externalRid: 'rid-dm',
      externalRcid: 'rcid-dm',
    })

    store.upsertAiChatSession({
      platform: 'whatsapp',
      conversationId: '111@g.us',
      chatType: 'group',
      accountName: 'reserva',
      externalCid: 'cid-g1-reserva',
      externalRid: 'rid-g1-r',
      externalRcid: 'rcid-g1-r',
    })

    expect(
      store.getAiChatSession('whatsapp', '111@g.us', 'principal')?.externalCid
    ).toBe('cid-g1')
    expect(
      store.getAiChatSession('whatsapp', '222@g.us', 'principal')?.externalCid
    ).toBe('cid-g2')
    expect(
      store.getAiChatSession(
        'whatsapp',
        '5511888887777@s.whatsapp.net',
        'principal'
      )?.externalCid
    ).toBe('cid-dm')
    expect(
      store.getAiChatSession('whatsapp', '111@g.us', 'reserva')?.externalCid
    ).toBe('cid-g1-reserva')
  })

  it('limpa memoria de um chat especifico sem afetar os outros', async () => {
    const store = await loadSessionStore()

    store.upsertAiChatSession({
      platform: 'whatsapp',
      conversationId: '111@g.us',
      chatType: 'group',
      accountName: 'principal',
      externalCid: 'cid-g1',
      externalRid: 'rid-1',
      externalRcid: 'rcid-1',
    })
    store.upsertAiChatSession({
      platform: 'whatsapp',
      conversationId: '222@g.us',
      chatType: 'group',
      accountName: 'principal',
      externalCid: 'cid-g2',
      externalRid: 'rid-2',
      externalRcid: 'rcid-2',
    })

    const cleared = store.clearAiChatSessionMemory('whatsapp', '111@g.us')
    expect(cleared).toEqual([{ accountName: 'principal', externalCid: 'cid-g1' }])

    const resetGroup1 = store.getAiChatSession(
      'whatsapp',
      '111@g.us',
      'principal'
    )
    expect(resetGroup1?.externalCid).toBeNull()
    expect(resetGroup1?.messagesCount).toBe(0)

    expect(
      store.getAiChatSession('whatsapp', '222@g.us', 'principal')?.externalCid
    ).toBe('cid-g2')
  })

  it('bloqueia e desbloqueia chats mesmo antes da primeira mensagem', async () => {
    const store = await loadSessionStore()
    const dmJid = '5511777776666@s.whatsapp.net'

    expect(store.isAiChatBlocked('whatsapp', dmJid)).toBe(false)

    store.setAiChatBlocked('whatsapp', dmJid, true, 'dm')
    expect(store.isAiChatBlocked('whatsapp', dmJid)).toBe(true)

    store.setAiChatBlocked('whatsapp', dmJid, false, 'dm')
    expect(store.isAiChatBlocked('whatsapp', dmJid)).toBe(false)
  })

  it('encontra sessoes expiradas apos TTL e preserva bloqueio ao expirar', async () => {
    const store = await loadSessionStore()
    const now = new Date('2026-11-24T12:00:00.000Z')
    const fourDaysAgo = new Date('2026-11-20T11:59:00.000Z')
    const oneDayAgo = new Date('2026-11-23T12:00:00.000Z')

    store.upsertAiChatSession({
      platform: 'whatsapp',
      conversationId: 'old@g.us',
      chatType: 'group',
      accountName: 'principal',
      externalCid: 'cid-old',
      externalRid: 'rid-old',
      externalRcid: 'rcid-old',
      now: fourDaysAgo,
    })

    store.upsertAiChatSession({
      platform: 'whatsapp',
      conversationId: 'recent@g.us',
      chatType: 'group',
      accountName: 'principal',
      externalCid: 'cid-recent',
      externalRid: 'rid-recent',
      externalRcid: 'rcid-recent',
      now: oneDayAgo,
    })

    store.setAiChatBlocked('whatsapp', 'old@g.us', true, 'group')

    const expired = store.findExpiredAiChatSessions(3, now)
    expect(expired.map((s) => s.conversationId)).toEqual(['old@g.us'])

    store.expireAiChatSessionRow(expired[0]!.id)
    expect(store.isAiChatBlocked('whatsapp', 'old@g.us')).toBe(true)
    expect(
      store.getAiChatSession('whatsapp', 'old@g.us', 'principal')?.externalCid
    ).toBeNull()
  })
})
