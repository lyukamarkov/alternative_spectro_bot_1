/** Formatacao compartilhada do calendario de lancamentos. */

import { CONTENT, type Lang } from '../../content/index.js'

export interface ReleaseCalendarMessageItem {
  date: string
  title: string
  artist: string
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

/**
 * Monta a mesma agenda para respostas de comando e envios automaticos.
 * A lista e ordenada por data sem alterar o array recebido.
 */
export function formatReleaseCalendarMessage(
  lang: Lang,
  calendarReleases: readonly ReleaseCalendarMessageItem[]
): string {
  const content = CONTENT[lang].releases
  if (calendarReleases.length === 0) {
    return `${content.header}\n\n${content.empty}`
  }

  const lines = [...calendarReleases]
    .sort((left, right) => left.date.localeCompare(right.date))
    .map(
      (release) =>
        `💿 *${formatReleaseDate(release.date)}* - ${release.title}\n    ${release.artist}`
    )
    .join('\n\n')

  return `${content.header}\n\n${lines}`
}

function formatReleaseDate(iso: string): string {
  const [, month, day] = iso.split('-')
  const monthName = MONTH_NAMES[Number.parseInt(month ?? '1', 10) - 1] ?? month
  return `${monthName} ${day}`
}
