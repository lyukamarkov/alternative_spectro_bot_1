/**
 * Spectro Bot -- Entry point.
 */

import { env } from './config/env.js'
import { logger } from './core/logger.js'
import { BaileysClient } from './core/baileys/baileysClient.js'
import { Broadcaster, type BroadcastClient } from './core/broadcaster.js'
import { DiscordClient } from './core/discord/discordClient.js'
import { MockWaClient } from './core/mockWaClient.js'
import { Router } from './core/router.js'
import type { WaClient } from './core/waClient.js'

import { handleParticipantUpdate } from './modules/groups/events/participantUpdate.js'
import { registerCommands } from './modules/registerCommands.js'

import { startReleaseNotifier } from './scheduler/releaseNotifier.js'
import { startPromoSender } from './scheduler/promoSender.js'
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
  const discordClient = env.DISCORD_ENABLED ? new DiscordClient({ logger }) : null

  const router = new Router(logger)
  registerCommands(router)

  waClient.onMessage((msg) => router.handle(msg, waClient))
  waClient.onParticipantUpdate((update) => handleParticipantUpdate(update, waClient))
  discordClient?.onCommand((command) => router.handleCommand(command))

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

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Sinal ${signal} recebido -- encerrando...`)
    await discordClient?.disconnect()
    await waClient.disconnect()
    logger.info('Bot encerrado. Ate logo!')
    process.exit(0)
  }

  process.on('SIGINT',  () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))

  logger.info(
    env.WA_CLIENT === 'mock'
      ? 'Iniciando cliente WhatsApp mock...'
      : 'Iniciando conexao com o WhatsApp...'
  )

  try {
    await waClient.connect()

    if (discordClient) {
      logger.info('Iniciando conexao com o Discord...')
      await discordClient.connect()
    }

    logger.info('Bot online e pronto para receber comandos.')
    logger.info('Pressione Ctrl+C para encerrar.')
    startReleaseNotifier(broadcaster, logger)
    startPromoSender(broadcaster, logger)
  } catch (err) {
    logger.error({ err }, 'Falha ao conectar. Verifique os logs acima.')
    process.exit(1)
  }
}

main().catch((err: unknown) => {
  logger.error({ err }, 'Erro fatal nao tratado')
  process.exit(1)
})
