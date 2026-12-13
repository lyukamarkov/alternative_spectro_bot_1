import { env } from '../../../config/env.js'
import type { CommandContext } from '../../../core/commands.js'
import type { DiscordClient } from '../../../core/discord/discordClient.js'
import {
  deleteMentionAlias,
  listMentionAliases,
  renderMentionAliasesForDiscord,
  upsertMentionAlias,
  type MentionAliasKind,
} from '../../../core/discord/mentionAliases.js'

export function createAliasCommand(
  discordClient: DiscordClient | null
): (ctx: CommandContext) => Promise<void> {
  return async (ctx) => {
    if (!ctx.isOwner) {
      ctx.reply('Only bot owners can use this command.')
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

    if (sub === 'preview') {
      previewAlias(ctx)
      return
    }

    if (sub === 'set') {
      await setAlias(ctx, discordClient)
      return
    }

    if (sub === 'del' || sub === 'delete' || sub === 'remove') {
      removeAlias(ctx)
      return
    }

    replyUsage(ctx)
  }
}

async function setAlias(
  ctx: CommandContext,
  discordClient: DiscordClient | null
): Promise<void> {
  const kind = parseKind(ctx.args[1])
  const raw = ctx.args.slice(2).join(' ')
  const parts = raw.split('|').map((part) => part.trim())
  const alias = parts[0]
  const targetId = parts[1]

  if (!kind || !alias || !targetId || !/^\d{10,}$/.test(targetId)) {
    ctx.reply(
      `Usage: ${env.BOT_PREFIX}alias set <user|role|channel> <name> | <id>`
    )
    return
  }

  const target = await discordClient?.resolveMentionTarget(kind, targetId)
  if (discordClient && !target) {
    ctx.reply(
      `ID invalido para ${describeKind(kind)} neste servidor. ` +
        'Copie o ID diretamente do cargo, canal ou membro correto no Discord e tente novamente.'
    )
    return
  }

  upsertMentionAlias({
    kind,
    alias,
    targetId,
    updatedBy: ctx.senderId,
  })

  const targetName = target ? ` (${target.name})` : ''
  ctx.reply(`Alias saved: ${kind} ${alias} -> ${targetId}${targetName}`)
}

function removeAlias(ctx: CommandContext): void {
  const kind = parseKind(ctx.args[1])
  const alias = ctx.args.slice(2).join(' ').trim()

  if (!kind || !alias) {
    ctx.reply(`Usage: ${env.BOT_PREFIX}alias del <user|role|channel> <name>`)
    return
  }

  const deleted = deleteMentionAlias(kind, alias)
  ctx.reply(
    deleted
      ? `Alias removed: ${kind} ${alias}`
      : `Alias not found: ${kind} ${alias}`
  )
}

function replyList(ctx: CommandContext): void {
  const aliases = listMentionAliases()
  if (aliases.length === 0) {
    ctx.reply('No mention aliases configured.')
    return
  }

  const lines = aliases.map((alias) => {
    const prefix = alias.kind === 'channel' ? '#' : '@'
    return `${alias.kind} ${prefix}${alias.alias} -> ${alias.targetId}`
  })

  ctx.reply(`*Mention Aliases*\n\n${lines.join('\n')}`)
}

function previewAlias(ctx: CommandContext): void {
  const text = ctx.args.slice(1).join(' ').trim()
  if (!text) {
    ctx.reply(`Usage: ${env.BOT_PREFIX}alias preview <text>`)
    return
  }

  const rendered = renderMentionAliasesForDiscord(text)
  ctx.reply(`Input:\n${text}\n\nRendered:\n${rendered}`)
}

function replyUsage(ctx: CommandContext): void {
  ctx.reply(
    `Usage:\n` +
      `${env.BOT_PREFIX}alias list\n` +
      `${env.BOT_PREFIX}alias preview @Founder #guide-rules\n` +
      `${env.BOT_PREFIX}alias set role Founder | 123456789012345678\n` +
      `${env.BOT_PREFIX}alias set channel guide-rules | 123456789012345678\n` +
      `${env.BOT_PREFIX}alias set user Raul | 123456789012345678\n` +
      `${env.BOT_PREFIX}alias del <user|role|channel> <name>`
  )
}

function parseKind(value: string | undefined): MentionAliasKind | null {
  if (value === 'user' || value === 'role' || value === 'channel') return value
  return null
}

function describeKind(kind: MentionAliasKind): string {
  if (kind === 'role') return 'cargo'
  if (kind === 'channel') return 'canal'
  return 'usuario'
}
