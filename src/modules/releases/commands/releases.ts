/**
 * Comando !releases.
 *
 * Publico:  !releases
 * Dono:     !releases calendar [channel_id]   (somente Discord)
 * Dono:     !releases update <calendario>     (WhatsApp ou Discord)
 */

import { asc, gte } from 'drizzle-orm'

import { env } from '../../../config/env.js'
import type { Broadcaster } from '../../../core/broadcaster.js'
import type { CommandHandler, CommandContext } from '../../../core/commands.js'
import type { DiscordClient } from '../../../core/discord/discordClient.js'
import { getDateInTimezone } from '../../../core/time.js'
import { db } from '../../../db/index.js'
import { releases } from '../../../db/schema.js'
import {
  getReleaseCalendarTarget,
  replaceCalendarReleases,
  setReleaseCalendarMessageIds,
  setReleaseCalendarTarget,
} from '../calendarStore.js'
import { parseReleaseCalendar } from '../calendarParser.js'
import { formatReleaseCalendarMessage } from '../calendarMessage.js'

export function createReleasesCommand(
  discordClient: DiscordClient | null,
  broadcaster: Broadcaster | null
): CommandHandler {
  return async (ctx) => {
    const subcommand = ctx.args[0]?.toLowerCase()
    if (subcommand === 'calendar') {
      configureCalendar(ctx)
      return
    }
    if (subcommand === 'update') {
      await updateCalendar(ctx, discordClient, broadcaster)
      return
    }
    if (subcommand === 'status') {
      replyStatus(ctx)
      return
    }

    replyReleases(ctx)
  }
}

function configureCalendar(ctx: CommandContext): void {
  if (!ctx.isOwner) {
    ctx.reply('Only bot owners can configure the releases calendar.')
    return
  }
  if (ctx.platform !== 'discord' || !ctx.guildId) {
    ctx.reply('Configure the releases calendar from Discord.')
    return
  }

  const channelId = ctx.args[1] ?? ctx.conversationId
  if (!/^\d{10,}$/.test(channelId)) {
    ctx.reply(`Usage: ${env.BOT_PREFIX}releases calendar [discord_channel_id]`)
    return
  }

  setReleaseCalendarTarget(ctx.guildId, channelId, ctx.senderId)
  ctx.reply(
    `Releases calendar configured for <#${channelId}>. ` +
      `Use ${env.BOT_PREFIX}releases update followed by the complete calendar.`
  )
}

async function updateCalendar(
  ctx: CommandContext,
  discordClient: DiscordClient | null,
  broadcaster: Broadcaster | null
): Promise<void> {
  if (!ctx.isOwner) {
    ctx.reply('Only bot owners can update the releases calendar.')
    return
  }

  const target = getReleaseCalendarTarget()
  if (!target) {
    ctx.reply(
      `Calendar channel not configured. On Discord, run ${env.BOT_PREFIX}releases calendar first.`
    )
    return
  }
  if (!discordClient) {
    ctx.reply('Discord is not connected; the calendar was not changed.')
    return
  }

  const calendarText = extractCalendarText(ctx)
  if (!calendarText) {
    ctx.reply(updateUsage())
    return
  }

  const parsed = parseReleaseCalendar(calendarText)
  if (!parsed.ok) {
    ctx.reply(`Calendar not updated: ${parsed.error}`)
    return
  }

  const today = getDateInTimezone(env.TIMEZONE)
  const upcoming = parsed.releases.filter((release) => release.date >= today)
  if (upcoming.length === 0) {
    ctx.reply('Calendar not updated: it has no releases scheduled for today or later.')
    return
  }

  // Publica primeiro. Se Discord falhar, a base local permanece intacta.
  const messageIds = await discordClient.replaceTextMessages(
    target.channelId,
    calendarText,
    target.messageIds
  )
  if (!messageIds) {
    ctx.reply(
      'Calendar not updated: the bot could not publish in the configured Discord channel.'
    )
    return
  }

  replaceCalendarReleases(upcoming, ctx.senderId)
  setReleaseCalendarMessageIds(messageIds, ctx.senderId)

  const sentToWhatsApp = broadcaster
    ? await broadcaster.sendToEnabledChannels(
        (lang) => formatReleaseCalendarMessage(lang, upcoming),
        false,
        'whatsapp'
      )
    : 0

  ctx.reply(
    `Calendar updated: ${upcoming.length} upcoming release(s); ` +
      `${sentToWhatsApp} authorized WhatsApp group(s) received the update.`
  )
}

function replyStatus(ctx: CommandContext): void {
  const target = getReleaseCalendarTarget()
  if (!target) {
    ctx.reply('Releases calendar is not configured.')
    return
  }

  ctx.reply(
    `Releases calendar: <#${target.channelId}>; ` +
      `${target.messageIds.length} managed Discord message(s).`
  )
}

function replyReleases(ctx: CommandContext): void {
  const today = getDateInTimezone(env.TIMEZONE)

  const rows = db
    .select()
    .from(releases)
    .where(gte(releases.date, today))
    .orderBy(asc(releases.date))
    .all()

  ctx.reply(formatReleaseCalendarMessage(ctx.lang, rows))
}

function extractCalendarText(ctx: CommandContext): string {
  const raw = ctx.text.slice(env.BOT_PREFIX.length).trimStart()
  const commandRemoved = raw.replace(/^releases\b/i, '').trimStart()
  return commandRemoved.replace(/^update\b/i, '').trim()
}

function updateUsage(): string {
  return (
    `Usage:\n${env.BOT_PREFIX}releases update\n` +
    `JULY 2026\n💿 02 July\nTitle: Dark for Me\nArtist: Kiesky`
  )
}
