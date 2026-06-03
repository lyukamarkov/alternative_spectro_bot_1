/**
 * Comando group -- src/modules/groups/commands/group.ts
 *
 * Ativa ou desativa o bot em um grupo. Apenas donos podem usar.
 *
 * Uso:
 *   <prefix>group on  -- autoriza o grupo, bot comeca a operar
 *   <prefix>group off -- revoga a autorizacao, bot para de responder
 *
 * Por padrao todos os grupos ficam desativados. Mesmo que o bot seja
 * adicionado acidentalmente em um grupo, ele nao responde a nada ate
 * que um dono execute <prefix>group on naquele grupo.
 *
 * Excecao no router: <prefix>group on funciona mesmo em grupos nao autorizados
 * (caso contrario nao haveria como ativa-los). Qualquer outro comando
 * continua ignorado ate o grupo ser ativado.
 */

import { env } from '../../../config/env.js'
import { CONTENT } from '../../../content/index.js'
import { getChannelSettings, setChannelEnabled } from '../../../core/channelSettings.js'
import type { CommandContext } from '../../../core/commands.js'

export function handleGroup(ctx: CommandContext): void {
  // Verificacao de permissao: apenas donos
  if (!ctx.isOwner) {
    ctx.reply('Only bot owners can use this command.')
    return
  }

  const sub = ctx.args[0]?.toLowerCase()

  if (sub !== 'on' && sub !== 'off') {
    ctx.reply(`Usage: ${env.BOT_PREFIX}group on | off`)
    return
  }

  const enabling = sub === 'on'
  const fb = CONTENT[ctx.lang].feedback

  // Consulta o estado atual do grupo antes de agir
  const existing = getChannelSettings(ctx.platform, ctx.conversationId)
  const alreadyEnabled = existing?.enabled ?? false

  // Sem mudanca de estado -- avisa e encerra
  if (enabling && alreadyEnabled) {
    ctx.reply(fb.groupOnAlready)
    return
  }
  if (!enabling && !alreadyEnabled && existing) {
    ctx.reply(fb.groupOffAlready)
    return
  }

  setChannelEnabled({
    platform: ctx.platform,
    externalId: ctx.conversationId,
    guildId: ctx.guildId ?? null,
    name: ctx.conversationName ?? existing?.name ?? null,
    enabled: enabling,
    updatedBy: ctx.senderId,
  })

  ctx.reply(enabling ? fb.groupOn : fb.groupOff)
}
