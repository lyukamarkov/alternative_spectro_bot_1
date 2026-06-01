/**
 * Spectro Bot -- Entry point.
 */

import { env } from './config/env.js'
import { logger } from './core/logger.js'
import { BaileysClient } from './core/baileys/baileysClient.js'
import { Router } from './core/router.js'

// Groups
import { handleGrupo } from './modules/groups/commands/grupo.js'
import { handleGroupId } from './modules/groups/commands/groupid.js'
import { handleWelcome } from './modules/groups/commands/welcome.js'
import { handleParticipantUpdate } from './modules/groups/events/participantUpdate.js'

// Core
import { handlePing } from './modules/core/commands/ping.js'
import { handleStart } from './modules/core/commands/start.js'
import { handleMenu } from './modules/core/commands/menu.js'
import { handleHelp } from './modules/core/commands/help.js'
import { handleAbout } from './modules/core/commands/about.js'
import { handleRules } from './modules/core/commands/rules.js'
import { handleLinks } from './modules/core/commands/links.js'
import { handlePlaylist } from './modules/core/commands/playlist.js'
import { handleLabelRules } from './modules/core/commands/labelrules.js'
import { handleLevels } from './modules/core/commands/levels.js'
import { handleRoles } from './modules/core/commands/roles.js'

// Releases
import { handleReleases } from './modules/releases/commands/releases.js'
import { handleAddRelease } from './modules/releases/commands/addRelease.js'
import { handleDelRelease } from './modules/releases/commands/delRelease.js'
import { handleClearReleases } from './modules/releases/commands/clearReleases.js'

// Artists
import { handleRanking } from './modules/artists/commands/ranking.js'
import { handleAddArtist } from './modules/artists/commands/addArtist.js'
import { handleDelArtist } from './modules/artists/commands/delArtist.js'

import { startReleaseNotifier } from './scheduler/releaseNotifier.js'
import { startPromoSender } from './scheduler/promoSender.js'
import { handlePromo } from './modules/promo/commands/promo.js'
import './db/index.js'
import { seedPromoIfEmpty } from './db/seedPromo.js'

seedPromoIfEmpty()

const VERSION = '0.2.0'

async function main(): Promise<void> {
  logger.info(`Spectro Bot v${VERSION} iniciando...`)

  const client = new BaileysClient({
    logger,
    pairingMethod: env.PAIRING_METHOD,
    botPhone: env.BOT_PHONE,
  })

  const router = new Router(logger)

  // --- Group admin ---
  router.register('group',   handleGrupo)
  router.register('groupid', handleGroupId)
  router.register('welcome', handleWelcome)
  router.register('promo',   handlePromo)

  // --- Core (public) ---
  router.register('ping',       handlePing)
  router.register('start',      handleStart)
  router.register('menu',       handleMenu)
  router.register('help',       handleHelp)
  router.register('about',      handleAbout)
  router.register('rules',      handleRules)
  router.register('links',      handleLinks)
  router.register('playlist',   handlePlaylist)
  router.register('labelrules', handleLabelRules)
  router.register('levels',     handleLevels)
  router.register('roles',      handleRoles)

  // --- Releases ---
  router.register('releases',      handleReleases)
  router.register('addrelease',    handleAddRelease)
  router.register('delrelease',    handleDelRelease)
  router.register('clearreleases', handleClearReleases)

  // --- Artists ---
  router.register('ranking',   handleRanking)
  router.register('addartist', handleAddArtist)
  router.register('delartist', handleDelArtist)

  client.onMessage((msg) => router.handle(msg, client))
  client.onParticipantUpdate((update) => handleParticipantUpdate(update, client))

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Sinal ${signal} recebido -- encerrando...`)
    await client.disconnect()
    logger.info('Bot encerrado. Ate logo!')
    process.exit(0)
  }

  process.on('SIGINT',  () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))

  logger.info('Iniciando conexao com o WhatsApp...')

  try {
    await client.connect()
    logger.info('Bot online e pronto para receber comandos.')
    logger.info('Pressione Ctrl+C para encerrar.')
    startReleaseNotifier(client, logger)
    startPromoSender(client, logger)
  } catch (err) {
    logger.error({ err }, 'Falha ao conectar. Verifique os logs acima.')
    process.exit(1)
  }
}

main().catch((err: unknown) => {
  logger.error({ err }, 'Erro fatal nao tratado')
  process.exit(1)
})
