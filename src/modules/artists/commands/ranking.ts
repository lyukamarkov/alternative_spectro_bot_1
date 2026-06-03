/**
 * Comando !ranking -- src/modules/artists/commands/ranking.ts
 *
 * Exibe o ranking de artistas por numero de lancamentos.
 * Qualquer membro pode usar.
 */

import { desc } from 'drizzle-orm'

import { CONTENT } from '../../../content/index.js'
import type { CommandContext } from '../../../core/commands.js'
import { db } from '../../../db/index.js'
import { artists } from '../../../db/schema.js'

const MEDALS = ['🥇', '🥈', '🥉']

export function handleRanking(ctx: CommandContext): void {
  const c = CONTENT[ctx.lang]

  const rows = db
    .select()
    .from(artists)
    .orderBy(desc(artists.releasesCount))
    .all()

  if (rows.length === 0) {
    ctx.reply(`${c.ranking.header}\n\n${c.ranking.empty}`)
    return
  }

  const lines = rows.map((a, i) => {
    const pos = i < 3 ? MEDALS[i] : `${i + 1}.`
    const label = a.releasesCount === 1 ? c.ranking.singular : c.ranking.plural
    return `${pos} *${a.name}* - ${a.releasesCount} ${label}`
  })

  ctx.reply(`${c.ranking.header}\n\n${lines.join('\n')}`)
}
