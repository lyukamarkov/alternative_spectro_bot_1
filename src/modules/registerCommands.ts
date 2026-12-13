/**
 * Registro central de comandos.
 *
 * O entrypoint instancia o Router; este modulo declara quais handlers
 * pertencem ao bot. Mantemos imports e aliases em um lugar so.
 */

import type { Router } from '../core/router.js'
import type { Broadcaster } from '../core/broadcaster.js'
import type { DiscordContentSync } from '../content/discordSync.js'
import type { DiscordClient } from '../core/discord/discordClient.js'
import type { WaClient } from '../core/waClient.js'
import type { SpectroAiService } from './ai/spectroAiService.js'
import type { OutreachService } from './outreach/services/outreachService.js'

// Artists
import { handleAddArtist } from './artists/commands/addArtist.js'
import { handleDelArtist } from './artists/commands/delArtist.js'
import { handleRanking } from './artists/commands/ranking.js'

// AI
import { createAiCommand } from './ai/commands/ai.js'
import {
  createAutoSaiCommand,
  createCloseSaiCommand,
  createOpenSaiCommand,
} from './ai/commands/openSai.js'
import { createSaiCommand } from './ai/commands/sai.js'
import { createGeminiCommand } from './gemini/commands/gemini.js'

// Core
import { handleAbout } from './core/commands/about.js'
import { handleAdminMenu } from './core/commands/adminMenu.js'
import { handleHelp } from './core/commands/help.js'
import { handleLabelRules } from './core/commands/labelrules.js'
import { handleLevels } from './core/commands/levels.js'
import { handleLinks } from './core/commands/links.js'
import { handleMenu } from './core/commands/menu.js'
import { handleOwnerMenu } from './core/commands/ownerMenu.js'
import { handlePing } from './core/commands/ping.js'
import { handlePlaylist } from './core/commands/playlist.js'
import { handleRoles } from './core/commands/roles.js'
import { handleRules } from './core/commands/rules.js'
import { handleStart } from './core/commands/start.js'

// Content
import { createAliasCommand } from './content/commands/alias.js'
import { createContentSourceCommand } from './content/commands/contentSource.js'

// Groups
import { createBanCommand } from './groups/commands/ban.js'
import { createGhostsCommand } from './groups/commands/ghosts.js'
import { handleGroup } from './groups/commands/group.js'
import { handleGroupId } from './groups/commands/groupid.js'
import { handleWelcome } from './groups/commands/welcome.js'

// Moderation
import { handleAntiprofane } from './moderation/commands/antiprofane.js'
import { handleBadwords } from './moderation/commands/badwords.js'
import {
  handleClearStrikes,
  handleStrikes,
} from './moderation/commands/strikes.js'

// Promo & Outreach
import { createDivulgarCommand } from './outreach/commands/divulgar.js'
import { handlePromo } from './promo/commands/promo.js'

// Platform
import { createPlatformToggleCommand } from './platform/commands/platformToggle.js'

// Releases
import { handleAddRelease } from './releases/commands/addRelease.js'
import { handleClearReleases } from './releases/commands/clearReleases.js'
import { handleDelRelease } from './releases/commands/delRelease.js'
import { createReleasesCommand } from './releases/commands/releases.js'

export interface RegisterCommandServices {
  broadcaster?: Broadcaster | null
  contentSync?: DiscordContentSync | null
  discordClient?: DiscordClient | null
  outreachService?: OutreachService | null
  spectroAiService?: SpectroAiService | null
  waClient?: WaClient | null
}

export function registerCommands(
  router: Router,
  services: RegisterCommandServices = {}
): void {
  // Group admin
  router.register('group', handleGroup)
  router.register('channel', handleGroup)
  router.register('ban', createBanCommand(services.waClient ?? null))
  router.register('ghosts', createGhostsCommand(services.waClient ?? null))
  router.register('ghost', createGhostsCommand(services.waClient ?? null))
  router.register('fantasmas', createGhostsCommand(services.waClient ?? null))
  router.register('groupid', handleGroupId)
  router.register('channelid', handleGroupId)
  router.register('welcome', handleWelcome)
  router.register('antiprofane', handleAntiprofane)
  router.register('antipalavrao', handleAntiprofane)
  router.register('antipalavroes', handleAntiprofane)
  router.register('badwords', handleBadwords)
  router.register('badword', handleBadwords)
  router.register('strikes', handleStrikes)
  router.register('strike', handleStrikes)
  router.register('clearstrikes', handleClearStrikes)
  router.register('clearstrike', handleClearStrikes)
  router.register('promo', handlePromo)
  if (services.outreachService) {
    const handleOutreach = createDivulgarCommand(services.outreachService)
    router.register('outreach', handleOutreach)
    router.register('divulgar', handleOutreach)
    router.register('divulgacao', handleOutreach)
    router.register('divulgação', handleOutreach)
  }
  router.register('alias', createAliasCommand(services.discordClient ?? null))
  router.register(
    'contentsource',
    createContentSourceCommand(services.contentSync ?? null)
  )

  // Platform admin
  const handleWhatsapp = createPlatformToggleCommand('whatsapp')
  const handleDiscord = createPlatformToggleCommand('discord')
  router.register('whatsapp', handleWhatsapp)
  router.register('wa', handleWhatsapp)
  router.register('discord', handleDiscord)
  router.register('dc', handleDiscord)

  // AI
  if (services.spectroAiService) {
    router.register('ai', createAiCommand(services.spectroAiService))
    router.register('sai', createSaiCommand(services.spectroAiService))
    router.register('opensai', createOpenSaiCommand(services.spectroAiService))
    router.register('closesai', createCloseSaiCommand())
    const handleAutoSai = createAutoSaiCommand(services.spectroAiService)
    router.register('autossai', handleAutoSai)
    router.register('autosai', handleAutoSai)
  }
  const handleGemini = createGeminiCommand()
  router.register('gemini', handleGemini)
  router.register('g', handleGemini)

  // Core public
  router.register('ping', handlePing)
  router.register('start', handleStart)
  router.register('menu', handleMenu)
  router.register('admin', handleAdminMenu)
  router.register('adm', handleAdminMenu)
  router.register('owner', handleOwnerMenu)
  router.register('dono', handleOwnerMenu)
  router.register('help', handleHelp)
  router.register('about', handleAbout)
  router.register('rules', handleRules)
  router.register('links', handleLinks)
  router.register('playlist', handlePlaylist)
  router.register('labelrules', handleLabelRules)
  router.register('levels', handleLevels)
  router.register('roles', handleRoles)

  // Releases
  router.register(
    'releases',
    createReleasesCommand(
      services.discordClient ?? null,
      services.broadcaster ?? null
    )
  )
  router.register('addrelease', handleAddRelease)
  router.register('delrelease', handleDelRelease)
  router.register('clearreleases', handleClearReleases)

  // Artists
  router.register('ranking', handleRanking)
  router.register('addartist', handleAddArtist)
  router.register('delartist', handleDelArtist)
}
