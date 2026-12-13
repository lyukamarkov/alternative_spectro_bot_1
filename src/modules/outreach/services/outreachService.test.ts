import { afterEach, describe, expect, it, vi } from 'vitest'
import pino from 'pino'

import type { WhatsAppCheckResult, WaClient } from '../../../core/waClient.js'

async function loadOutreachTestEnv() {
  vi.resetModules()
  vi.stubEnv('BOT_OWNERS', '5561999990000')
  vi.stubEnv('BOT_PREFIX', '!')
  vi.stubEnv('DATABASE_URL', 'file::memory:')
  vi.stubEnv('DISCORD_ENABLED', 'false')
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAIRING_METHOD', 'qr')
  vi.stubEnv('WA_CLIENT', 'mock')

  const { db } = await import('../../../db/index.js')
  const { outreachCampaigns, outreachNumbers } = await import(
    '../../../db/schema.js'
  )
  const settings = await import('./outreachSettings.js')
  const { OutreachService } = await import('./outreachService.js')

  return { db, outreachCampaigns, outreachNumbers, settings, OutreachService }
}

function createFakeWaClient(options: {
  checkFn: (phone: string) => Promise<WhatsAppCheckResult>
  sendFn?: (jid: string, text: string, automated?: boolean) => Promise<boolean>
}): {
  client: WaClient
  sentCalls: Array<{ jid: string; text: string; automated?: boolean }>
  checkedPhones: string[]
} {
  const sentCalls: Array<{ jid: string; text: string; automated?: boolean }> =
    []
  const checkedPhones: string[] = []

  const client = {
    connect: async () => {},
    disconnect: async () => {},
    onMessage: () => {},
    onParticipantUpdate: () => {},
    sendText: async (jid: string, text: string, automated = false) => {
      sentCalls.push({ jid, text, automated })
      if (options.sendFn) {
        return await options.sendFn(jid, text, automated)
      }
      return true
    },
    sendMedia: async () => true,
    sendMentionText: async () => true,
    resolvePhone: () => '',
    resolvePhoneAsync: async () => '',
    getDisplayName: () => undefined,
    removeGroupParticipant: async () => ({ status: 'success' }),
    getGroupParticipants: async () => [],
    deleteMessage: async () => true,
    checkWhatsAppNumber: async (phone: string) => {
      checkedPhones.push(phone)
      return await options.checkFn(phone)
    },
  } as unknown as WaClient

  return { client, sentCalls, checkedPhones }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('OutreachService', () => {
  it('reaches valid target in validos mode, uses returned jid with automated=false, and skips repeated phones across campaigns', async () => {
    const { db, outreachNumbers, settings, OutreachService } =
      await loadOutreachTestEnv()

    settings.setOutreachCount(2, 'owner-1')
    settings.setOutreachMode('validos', 'owner-1')

    // Sequencia deterministica que geraria 2 colisoes antes de 2 numeros novos
    let seq = 0
    const tails = [
      1000001, // campanha 1: invalido
      1000002, // campanha 1: valido #1
      1000003, // campanha 1: valido #2
      1000001, // campanha 2: colisao com banco (nao pode re-checar!)
      1000002, // campanha 2: colisao com banco (nao pode re-checar!)
      1000004, // campanha 2: valido #1 novo
      1000005, // campanha 2: valido #2 novo
    ]
    const randomIntFn = (min: number, maxExclusive: number): number => {
      if (maxExclusive === 10) return 9
      if (min >= 1000) return min
      const next = tails[seq] ?? 1000100 + seq
      seq += 1
      return next
    }

    const { client, sentCalls, checkedPhones } = createFakeWaClient({
      checkFn: async (phone) => {
        if (phone.endsWith('1000001')) return { status: 'not_found' }
        return {
          status: 'exists',
          jid: `${phone.replace(/^55619/, '5561')}@s.whatsapp.net`,
        }
      },
    })

    const service = new OutreachService({
      waClient: client,
      logger: pino({ level: 'silent' }),
      sleepFn: async () => {},
      randomIntFn,
    })

    const notifications1: string[] = []
    service.startCampaign({
      ddd: '61',
      rawMessage: 'Promo 1',
      requestedBy: 'owner-1',
      notify: (msg) => notifications1.push(msg),
    })
    await service.waitForActiveCampaign()

    expect(checkedPhones).toEqual([
      '5561991000001',
      '5561991000002',
      '5561991000003',
    ])
    expect(sentCalls).toEqual([
      {
        jid: '556191000002@s.whatsapp.net',
        text: 'Promo 1',
        automated: false,
      },
      {
        jid: '556191000003@s.whatsapp.net',
        text: 'Promo 1',
        automated: false,
      },
    ])
    expect(notifications1[0]).toContain('Concluída')

    // Segunda campanha nao pode re-checar 1000001 nem 1000002 ja persistidos
    settings.setOutreachMode('tentativas', 'owner-1')
    settings.setOutreachCount(2, 'owner-1')
    const notifications2: string[] = []
    service.startCampaign({
      ddd: '61',
      rawMessage: 'Promo 2',
      requestedBy: 'owner-1',
      notify: (msg) => notifications2.push(msg),
    })
    await service.waitForActiveCampaign()

    expect(checkedPhones).toEqual([
      '5561991000001',
      '5561991000002',
      '5561991000003',
      '5561991000004',
      '5561991000005',
    ])

    const dbRows = db.select().from(outreachNumbers).all()
    expect(dbRows).toHaveLength(5)
    expect(dbRows.find((r) => r.phone === '5561991000001')?.status).toBe(
      'invalid'
    )
    expect(notifications2[0]).toContain('tentativas')
  })

  it('deduplicates by returned JID even when phone numbers differ', async () => {
    const { db, outreachNumbers, settings, OutreachService } =
      await loadOutreachTestEnv()

    settings.setOutreachMode('validos', 'owner-1')
    settings.setOutreachCount(2, 'owner-1')
    settings.setOutreachMaxAttempts(5, 'owner-1')

    let tailSeq = 2000000
    const randomIntFn = (_min: number, maxExclusive: number): number => {
      if (maxExclusive === 10) return 9
      tailSeq += 1
      return tailSeq
    }

    // Primeiros 2 telefones resolvem para o mesmo JID (normalizacao de 9o digito)
    let checks = 0
    const { client, sentCalls } = createFakeWaClient({
      checkFn: async () => {
        checks += 1
        if (checks <= 2) {
          return { status: 'exists', jid: '556188887777@s.whatsapp.net' }
        }
        return { status: 'exists', jid: `55618888000${checks}@s.whatsapp.net` }
      },
    })

    const service = new OutreachService({
      waClient: client,
      logger: pino({ level: 'silent' }),
      sleepFn: async () => {},
      randomIntFn,
    })

    const notes: string[] = []
    service.startCampaign({
      ddd: '61',
      rawMessage: 'Teste JID',
      requestedBy: 'owner-1',
      notify: (m) => notes.push(m),
    })
    await service.waitForActiveCampaign()

    expect(sentCalls).toHaveLength(2)
    expect(sentCalls[0]?.jid).toBe('556188887777@s.whatsapp.net')
    expect(sentCalls[1]?.jid).toBe('556188880003@s.whatsapp.net')

    const rows = db.select().from(outreachNumbers).all()
    expect(rows).toHaveLength(2)
  })

  it('stops on maxAttempts in validos mode when too few valid numbers exist', async () => {
    const { db, outreachCampaigns, settings, OutreachService } =
      await loadOutreachTestEnv()

    settings.setOutreachMode('validos', 'owner-1')
    settings.setOutreachCount(10, 'owner-1')
    settings.setOutreachMaxAttempts(3, 'owner-1')

    let tailSeq = 3000000
    const { client } = createFakeWaClient({
      checkFn: async () => ({ status: 'not_found' }),
    })

    const service = new OutreachService({
      waClient: client,
      logger: pino({ level: 'silent' }),
      sleepFn: async () => {},
      randomIntFn: (_min, maxExclusive) =>
        maxExclusive === 10 ? 8 : ++tailSeq,
    })

    const notes: string[] = []
    const started = service.startCampaign({
      ddd: '11',
      rawMessage: 'Teste limite',
      requestedBy: 'owner-1',
      notify: (m) => notes.push(m),
    })
    await service.waitForActiveCampaign()

    const campaign = db.select().from(outreachCampaigns).all().find(
      (c) => c.id === started.campaignId
    )
    expect(campaign?.status).toBe('completed')
    expect(campaign?.stopReason).toBe('max_attempts')
    expect(campaign?.attemptsCount).toBe(3)
    expect(notes[0]).toContain('Teto de tentativas atingido')
  })

  it('aborts immediately when stopCampaign is called during sleep', async () => {
    const { db, outreachCampaigns, settings, OutreachService } =
      await loadOutreachTestEnv()

    settings.setOutreachMode('validos', 'owner-1')
    settings.setOutreachCount(10, 'owner-1')

    let tailSeq = 4000000
    const { client, sentCalls } = createFakeWaClient({
      checkFn: async (phone) => ({
        status: 'exists',
        jid: `${phone}@s.whatsapp.net`,
      }),
    })

    let resolveSleepStarted!: () => void
    const sleepStarted = new Promise<void>((resolve) => {
      resolveSleepStarted = resolve
    })

    const service = new OutreachService({
      waClient: client,
      logger: pino({ level: 'silent' }),
      randomIntFn: (_min, maxExclusive) =>
        maxExclusive === 10 ? 8 : ++tailSeq,
      sleepFn: (_ms, signal) =>
        new Promise((resolve) => {
          resolveSleepStarted()
          if (signal.aborted) {
            resolve()
            return
          }
          signal.addEventListener('abort', () => resolve(), { once: true })
        }),
    })

    const notes: string[] = []
    const started = service.startCampaign({
      ddd: '21',
      rawMessage: 'Teste parada',
      requestedBy: 'owner-1',
      notify: (m) => notes.push(m),
    })

    await sleepStarted
    expect(service.stopCampaign()).toBe(true)
    await service.waitForActiveCampaign()

    expect(sentCalls).toHaveLength(1)
    const campaign = db.select().from(outreachCampaigns).all().find(
      (c) => c.id === started.campaignId
    )
    expect(campaign?.status).toBe('stopped')
    expect(campaign?.stopReason).toBe('owner_stopped')
    expect(notes[0]).toContain('Parada')
  })

  it('does NOT save network errors as invalid and opens circuit breaker after 5 consecutive errors', async () => {
    const { db, outreachCampaigns, outreachNumbers, settings, OutreachService } =
      await loadOutreachTestEnv()

    settings.setOutreachMode('validos', 'owner-1')
    settings.setOutreachCount(10, 'owner-1')

    let tailSeq = 5000000
    const { client } = createFakeWaClient({
      checkFn: async () => ({ status: 'error', reason: 'timeout' }),
    })

    const service = new OutreachService({
      waClient: client,
      logger: pino({ level: 'silent' }),
      sleepFn: async () => {},
      randomIntFn: (_min, maxExclusive) =>
        maxExclusive === 10 ? 8 : ++tailSeq,
    })

    const notes: string[] = []
    const started = service.startCampaign({
      ddd: '61',
      rawMessage: 'Teste erro',
      requestedBy: 'owner-1',
      notify: (m) => notes.push(m),
    })
    await service.waitForActiveCampaign()

    expect(db.select().from(outreachNumbers).all()).toHaveLength(0)

    const campaign = db.select().from(outreachCampaigns).all().find(
      (c) => c.id === started.campaignId
    )
    expect(campaign?.status).toBe('failed')
    expect(campaign?.stopReason).toBe('consecutive_errors')
    expect(notes[0]).toContain('Circuit breaker')
  })

  it('recovers stale running campaigns as interrupted on startup', async () => {
    const { db, outreachCampaigns, OutreachService } =
      await loadOutreachTestEnv()
    const now = new Date()

    db.insert(outreachCampaigns)
      .values({
        ddd: '61',
        mode: 'validos',
        targetCount: 10,
        maxAttempts: 100,
        messagePreview: 'interrompida',
        status: 'running',
        requestedBy: 'owner-1',
        startedAt: now,
      })
      .run()

    const { client } = createFakeWaClient({
      checkFn: async () => ({ status: 'not_found' }),
    })
    const service = new OutreachService({
      waClient: client,
      logger: pino({ level: 'silent' }),
    })

    const recovered = service.recoverInterruptedCampaigns()
    expect(recovered).toBe(1)

    const row = db.select().from(outreachCampaigns).all()[0]
    expect(row?.status).toBe('interrupted')
    expect(row?.stopReason).toBe('interrupted_on_restart')
    expect(row?.finishedAt).toBeTruthy()
  })
})
