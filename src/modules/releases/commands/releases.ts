/**
 * Comando !releases -- src/modules/releases/commands/releases.ts
 *
 * Exibe os proximos lancamentos agendados (data >= hoje), ordenados por data.
 * Qualquer membro pode usar.
 */

import { gte, asc } from 'drizzle-orm'

import { CONTENT } from '../../../content/index.js'
import type { CommandContext } from '../../../core/commands.js'
import { db } from '../../../db/index.js'
import { releases } from '../../../db/schema.js'

const MONTH_NAMES = [
  'Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec',
]

function formatDate(iso: string): string {
  const [, m, d] = iso.split('-')
  const month = MONTH_NAMES[parseInt(m ?? '1', 10) - 1] ?? m
  return `${month} ${d}`
}

export function handleReleases(ctx: CommandContext): void {
  const c = CONTENT[ctx.lang]
  const today = new Date().toISOString().slice(0, 10)

  const rows = db
    .select()
    .from(releases)
    .where(gte(releases.date, today))
    .orderBy(asc(releases.date))
    .all()

  if (rows.length === 0) {
    ctx.reply(`${c.releases.header}\n\n${c.releases.empty}`)
    return
  }

  const lines = rows
    .map((r) => `💿 *${formatDate(r.date)}* - ${r.title}\n    ${r.artist}`)
    .join('\n\n')

  ctx.reply(`${c.releases.header}\n\n${lines}`)
}
