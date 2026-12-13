import { env } from '../../../config/env.js'
import type { DiscordContentSync } from '../../../content/discordSync.js'
import { parseLang, type Lang } from '../../../content/index.js'
import {
  isDynamicContentKey,
  listDynamicContentKeys,
  type DynamicContentKey,
} from '../../../content/keys.js'
import {
  disableContentSource,
  listContentSources,
  upsertContentSource,
} from '../../../content/store.js'
import type { CommandHandler, CommandContext } from '../../../core/commands.js'

export function createContentSourceCommand(
  contentSync: DiscordContentSync | null
): CommandHandler {
  return async (ctx) => {
    await handleContentSource(ctx, contentSync)
  }
}

async function handleContentSource(
  ctx: CommandContext,
  contentSync: DiscordContentSync | null
): Promise<void> {
  if (!ctx.isOwner) {
    ctx.reply('Only bot owners can use this command.')
    return
  }

  if (ctx.platform !== 'discord') {
    ctx.reply('This command must be used from Discord.')
    return
  }

  const sub = ctx.args[0]?.toLowerCase()

  if (!sub || sub === 'help') {
    replyUsage(ctx)
    return
  }

  if (sub === 'list') {
    replyList(ctx)
    return
  }

  if (sub === 'set') {
    await setSource(ctx, contentSync)
    return
  }

  if (sub === 'sync') {
    await syncSources(ctx, contentSync)
    return
  }

  if (sub === 'off') {
    disableSource(ctx)
    return
  }

  replyUsage(ctx)
}

async function setSource(
  ctx: CommandContext,
  contentSync: DiscordContentSync | null
): Promise<void> {
  const parsed = parseKeyLang(ctx.args[1], ctx.args[2])
  if (!parsed) {
    replyUsage(ctx)
    return
  }

  const messageRef = ctx.args[3]
  const ref = parseMessageRef(messageRef, ctx.guildId, ctx.conversationId)
  if (!ref) {
    ctx.reply(
      `Usage: ${env.BOT_PREFIX}contentsource set <key> <us|es|br> <message_id>`
    )
    return
  }

  upsertContentSource({
    key: parsed.key,
    language: parsed.language,
    guildId: ref.guildId,
    channelId: ref.channelId,
    messageId: ref.messageId,
    updatedBy: ctx.senderId,
  })

  if (!contentSync) {
    ctx.reply(
      'Content source saved. Discord sync service is not available in this runtime.'
    )
    return
  }

  const synced = await contentSync.syncSource(parsed.key, parsed.language)
  ctx.reply(
    synced
      ? `Content source saved and synced: ${parsed.key}/${parsed.language}.`
      : `Content source saved, but the message could not be fetched yet.`
  )
}

async function syncSources(
  ctx: CommandContext,
  contentSync: DiscordContentSync | null
): Promise<void> {
  if (!contentSync) {
    ctx.reply('Discord sync service is not available in this runtime.')
    return
  }

  const parsed = parseKeyLang(ctx.args[1], ctx.args[2])
  if (parsed) {
    const synced = await contentSync.syncSource(parsed.key, parsed.language)
    ctx.reply(
      synced
        ? `Synced ${parsed.key}/${parsed.language}.`
        : `Could not sync ${parsed.key}/${parsed.language}. Check the source mapping.`
    )
    return
  }

  const count = await contentSync.syncAll()
  ctx.reply(`Synced ${count} content source(s).`)
}

function disableSource(ctx: CommandContext): void {
  const parsed = parseKeyLang(ctx.args[1], ctx.args[2])
  if (!parsed) {
    replyUsage(ctx)
    return
  }

  const disabled = disableContentSource(parsed.key, parsed.language)
  ctx.reply(
    disabled
      ? `Content source disabled: ${parsed.key}/${parsed.language}.`
      : `Content source not found: ${parsed.key}/${parsed.language}.`
  )
}

function replyList(ctx: CommandContext): void {
  const sources = listContentSources()
  if (sources.length === 0) {
    ctx.reply('No content sources configured.')
    return
  }

  const lines = sources.map((source) => {
    const status = source.enabled ? 'on' : 'off'
    const synced = source.lastSyncedAt
      ? source.lastSyncedAt.toISOString().slice(0, 19)
      : 'never'
    return `${source.key}/${source.language} [${status}] <#${source.channelId}> ${source.messageId} synced=${synced}`
  })

  ctx.reply(`*Content Sources*\n\n${lines.join('\n')}`)
}

function replyUsage(ctx: CommandContext): void {
  ctx.reply(
    `Usage:\n` +
      `${env.BOT_PREFIX}contentsource list\n` +
      `${env.BOT_PREFIX}contentsource set <key> <us|es|br> <message_id_or_link>\n` +
      `${env.BOT_PREFIX}contentsource sync [key] [us|es|br]\n` +
      `${env.BOT_PREFIX}contentsource off <key> <us|es|br>\n\n` +
      `Keys: ${listDynamicContentKeys()}`
  )
}

function parseKeyLang(
  keyArg: string | undefined,
  langArg: string | undefined
): { key: DynamicContentKey; language: Lang } | null {
  const key = keyArg?.toLowerCase()
  const language = parseLang(langArg)

  if (!key || !isDynamicContentKey(key) || !language) return null
  return { key, language }
}

function parseMessageRef(
  value: string | undefined,
  currentGuildId: string | undefined,
  currentChannelId: string
): { guildId: string; channelId: string; messageId: string } | null {
  if (!value) return null

  const linkMatch = value.match(/channels\/(\d+)\/(\d+)\/(\d+)/)
  if (linkMatch?.[1] && linkMatch[2] && linkMatch[3]) {
    return {
      guildId: linkMatch[1],
      channelId: linkMatch[2],
      messageId: linkMatch[3],
    }
  }

  if (!/^\d{10,}$/.test(value) || !currentGuildId) return null

  return {
    guildId: currentGuildId,
    channelId: currentChannelId,
    messageId: value,
  }
}
