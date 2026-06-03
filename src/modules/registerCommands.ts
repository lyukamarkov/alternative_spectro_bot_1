/**
 * Registro central de comandos.
 *
 * O entrypoint instancia o Router; este modulo declara quais handlers
 * pertencem ao bot. Mantemos imports e aliases em um lugar so.
 */

import type { Router } from '../core/router.js'

// Artists
import { handleAddArtist } from './artists/commands/addArtist.js'
import { handleDelArtist } from './artists/commands/delArtist.js'
import { handleRanking } from './artists/commands/ranking.js'

// Core
import { handleAbout } from './core/commands/about.js'
import { handleHelp } from './core/commands/help.js'
import { handleLabelRules } from './core/commands/labelrules.js'
import { handleLevels } from './core/commands/levels.js'
import { handleLinks } from './core/commands/links.js'
import { handleMenu } from './core/commands/menu.js'
import { handlePing } from './core/commands/ping.js'
import { handlePlaylist } from './core/commands/playlist.js'
import { handleRoles } from './core/commands/roles.js'
import { handleRules } from './core/commands/rules.js'
import { handleStart } from './core/commands/start.js'

// Groups
import { handleGroup } from './groups/commands/group.js'
import { handleGroupId } from './groups/commands/groupid.js'
import { handleWelcome } from './groups/commands/welcome.js'

// Promo
import { handlePromo } from './promo/commands/promo.js'

// Releases
import { handleAddRelease } from './releases/commands/addRelease.js'
import { handleClearReleases } from './releases/commands/clearReleases.js'
import { handleDelRelease } from './releases/commands/delRelease.js'
import { handleReleases } from './releases/commands/releases.js'

export function registerCommands(router: Router): void {
  // Group admin
  router.register('group', handleGroup)
  router.register('channel', handleGroup)
  router.register('groupid', handleGroupId)
  router.register('channelid', handleGroupId)
  router.register('welcome', handleWelcome)
  router.register('promo', handlePromo)

  // Core public
  router.register('ping', handlePing)
  router.register('start', handleStart)
  router.register('menu', handleMenu)
  router.register('help', handleHelp)
  router.register('about', handleAbout)
  router.register('rules', handleRules)
  router.register('links', handleLinks)
  router.register('playlist', handlePlaylist)
  router.register('labelrules', handleLabelRules)
  router.register('levels', handleLevels)
  router.register('roles', handleRoles)

  // Releases
  router.register('releases', handleReleases)
  router.register('addrelease', handleAddRelease)
  router.register('delrelease', handleDelRelease)
  router.register('clearreleases', handleClearReleases)

  // Artists
  router.register('ranking', handleRanking)
  router.register('addartist', handleAddArtist)
  router.register('delartist', handleDelArtist)
}
