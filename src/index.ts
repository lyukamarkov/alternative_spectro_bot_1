/**
 * Spectro Bot -- Entry point.
 */

import { env } from './config/env.js'
import { logger } from './core/logger.js'
import { BaileysClient } from './core/baileys/baileysClient.js'
import { Broadcaster, type BroadcastClient } from './core/broadcaster.js'
import { ConnectionSupervisor } from './core/connectionSupervisor.js'
import { DiscordContentSync } from './content/discordSync.js'
import { DiscordClient } from './core/discord/discordClient.js'
import { MockWaClient } from './core/mockWaClient.js'
import { Router } from './core/router.js'
import type { WaClient } from './core/waClient.js'

import { handleParticipantUpdate } from './modules/groups/events/participantUpdate.js'
import { recordMessageActivity } from './modules/groups/services/activityTracker.js'
import { moderateWhatsAppMessage } from './modules/moderation/services/messageModerator.js'
import { registerCommands } from './modules/registerCommands.js'
import { SpectroAiService } from './modules/ai/spectroAiService.js'
import { OutreachService } from './modules/outreach/services/outreachService.js'

import { startAiSessionCleaner } from './scheduler/aiSessionCleaner.js'
import { startReleaseCalendarSender } from './scheduler/releaseNotifier.js'
import { startPromoSender } from './scheduler/promoSender.js'
import { startGhostScheduler } from './scheduler/ghostScheduler.js'
import './db/index.js'
import { seedPromoIfEmpty } from './db/seedPromo.js'

seedPromoIfEmpty()

const VERSION = '0.2.0'

async function main(): Promise<void> {
  logger.info(`Spectro Bot v${VERSION} iniciando...`)

  const waClient: WaClient =
    env.WA_CLIENT === 'mock'
      ? new MockWaClient({ logger })
      : new BaileysClient({
          logger,
          pairingMethod: env.PAIRING_METHOD,
          botPhone: env.BOT_PHONE,
        })
  const discordClient = env.DISCORD_ENABLED
    ? new DiscordClient({ logger })
    : null
  const contentSync = discordClient
    ? new DiscordContentSync(discordClient, logger)
    : null
  contentSync?.attach()

  const broadcastClients: BroadcastClient[] = [
    {
      platform: 'whatsapp',
      sendText: (conversationId, text, automated) =>
        waClient.sendText(conversationId, text, automated),
    },
  ]

  if (discordClient) {
    broadcastClients.push(discordClient)
  }

  const broadcaster = new Broadcaster(broadcastClients, logger)
  const router = new Router(logger)
  const spectroAiService = new SpectroAiService({ logger })
  const outreachService = new OutreachService({ waClient, logger })
  outreachService.recoverInterruptedCampaigns()
  registerCommands(router, {
    broadcaster,
    contentSync,
    discordClient,
    outreachService,
    spectroAiService,
    waClient,
  })

  waClient.onMessage(async (msg) => {
    const groupJid = msg.key?.remoteJid
    const participantJid = msg.key?.participant
    if (groupJid?.endsWith('@g.us') && !msg.key?.fromMe && participantJid) {
      const ts = msg.messageTimestamp
        ? new Date(Number(msg.messageTimestamp) * 1000)
        : new Date()
      void recordMessageActivity(groupJid, participantJid, ts)

      const wasModerated = await moderateWhatsAppMessage(msg, waClient, logger)
      if (wasModerated) return
    }
    void router.handle(msg, waClient)
  })
  waClient.onParticipantUpdate((update) =>
    handleParticipantUpdate(update, waClient)
  )
  discordClient?.onCommand((command) => router.handleCommand(command))
  const waSupervisor = new ConnectionSupervisor({
    platform: 'whatsapp',
    client: waClient,
    logger,
  })
  const discordSupervisor = discordClient
    ? new ConnectionSupervisor({
        platform: 'discord',
        client: discordClient,
        logger,
        onConnected: async () => {
          const synced = await contentSync?.syncAll()
          logger.info({ synced: synced ?? 0 }, 'Fontes de conteudo sincronizadas')
        },
      })
    : null

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Sinal ${signal} recebido -- encerrando...`)
    waSupervisor.stop()
    discordSupervisor?.stop()
    await Promise.allSettled([waClient.disconnect(), discordClient?.disconnect()])
    logger.info('Bot encerrado. Ate logo!')
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))

  logger.info(
    env.WA_CLIENT === 'mock'
      ? 'Iniciando cliente WhatsApp mock...'
      : 'Iniciando conexao com o WhatsApp...'
  )

  // Cada plataforma inicia no seu proprio supervisor. Uma indisponibilidade
  // inicial em um canal nao bloqueia nem encerra o outro.
  waSupervisor.start()
  if (discordSupervisor) {
    logger.info('Iniciando conexao com o Discord...')
    discordSupervisor.start()
  }

  startReleaseCalendarSender(broadcaster, logger)
  startPromoSender(broadcaster, logger)
  startGhostScheduler(waClient, logger)
  startAiSessionCleaner(spectroAiService, logger)
  logger.info('Supervisores de canal iniciados; bot pronto para operar.')
  logger.info('Pressione Ctrl+C para encerrar.')
}

main().catch((err: unknown) => {
  logger.error({ err }, 'Erro fatal nao tratado')
  process.exit(1)
})
