/**
 * Comando badwords -- src/modules/moderation/commands/badwords.ts
 *
 * Gerencia a lista de termos proibidos dinâmicos no banco.
 * Uso:
 *   !badwords add <palavra>
 *   !badwords del <palavra>
 *   !badwords list
 */

import { CONTENT } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import {
  addCustomBadword,
  deleteCustomBadword,
  listCustomBadwords,
} from '../services/profanityEngine.js'

export async function handleBadwords(ctx: CommandContext): Promise<void> {
  const fb = CONTENT[ctx.lang].feedback

  if (!ctx.isBotAdmin) {
    ctx.reply(formatOperationalTextForPlatform(fb.adminOnly, ctx.platform))
    return
  }

  const sub = ctx.args[0]?.toLowerCase()

  switch (sub) {
    case 'add': {
      const word = ctx.args.slice(1).join(' ').trim()
      if (!word) {
        ctx.reply(
          formatOperationalTextForPlatform(fb.badwordsUsage, ctx.platform)
        )
        return
      }

      await addCustomBadword(word, ctx.senderId)
      const msg = fb.badwordAdded.replace('{{word}}', word)
      ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
      return
    }

    case 'del':
    case 'remove': {
      const word = ctx.args.slice(1).join(' ').trim()
      if (!word) {
        ctx.reply(
          formatOperationalTextForPlatform(fb.badwordsUsage, ctx.platform)
        )
        return
      }

      await deleteCustomBadword(word)
      const msg = fb.badwordDeleted.replace('{{word}}', word)
      ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
      return
    }

    case 'list': {
      const words = await listCustomBadwords()
      if (words.length === 0) {
        ctx.reply(
          formatOperationalTextForPlatform(fb.badwordsListEmpty, ctx.platform)
        )
        return
      }

      const formattedList = words.map((w) => `• ${w}`).join('\n')
      const msg = fb.badwordsList.replace('{{list}}', formattedList)
      ctx.reply(formatOperationalTextForPlatform(msg, ctx.platform))
      return
    }

    default: {
      ctx.reply(
        formatOperationalTextForPlatform(fb.badwordsUsage, ctx.platform)
      )
      return
    }
  }
}
