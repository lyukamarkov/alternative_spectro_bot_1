/**
 * Parser do calendario canônico de lançamentos.
 *
 * Formato aceito:
 *   JULY 2026
 *   💿 02 July
 *   Title: Dark for Me
 *   Artist: Kiesky
 */

export interface CalendarReleaseInput {
  date: string
  title: string
  artist: string
}

export type CalendarParseResult =
  | { ok: true; releases: CalendarReleaseInput[] }
  | { ok: false; error: string }

const MONTHS: Record<string, string> = {
  january: '01',
  jan: '01',
  janeiro: '01',
  enero: '01',
  february: '02',
  feb: '02',
  fevereiro: '02',
  febrero: '02',
  march: '03',
  mar: '03',
  marco: '03',
  marzo: '03',
  april: '04',
  apr: '04',
  abril: '04',
  may: '05',
  maio: '05',
  mayo: '05',
  june: '06',
  jun: '06',
  junho: '06',
  junio: '06',
  july: '07',
  jul: '07',
  julho: '07',
  julio: '07',
  august: '08',
  aug: '08',
  agosto: '08',
  september: '09',
  sep: '09',
  sept: '09',
  setembro: '09',
  septiembre: '09',
  october: '10',
  oct: '10',
  outubro: '10',
  octubre: '10',
  november: '11',
  nov: '11',
  novembro: '11',
  noviembre: '11',
  december: '12',
  dec: '12',
  dezembro: '12',
  diciembre: '12',
}

interface PendingRelease {
  line: number
  date: string
  title?: string
  artist?: string
}

export function parseReleaseCalendar(text: string): CalendarParseResult {
  const lines = text.split(/\r?\n/)
  const releases: CalendarReleaseInput[] = []
  const seen = new Set<string>()
  let currentYear: string | null = null
  let pending: PendingRelease | null = null

  const finishPending = (): string | null => {
    if (!pending) return null
    if (!pending.title || !pending.artist) {
      return `Lançamento iniciado na linha ${pending.line} precisa de Title e Artist.`
    }

    const key = `${pending.date}\u0000${pending.title.toLocaleLowerCase()}`
    if (seen.has(key)) {
      return `Lançamento duplicado na linha ${pending.line}: ${pending.title}.`
    }
    seen.add(key)
    releases.push({
      date: pending.date,
      title: pending.title,
      artist: pending.artist,
    })
    pending = null
    return null
  }

  for (const [index, rawLine] of lines.entries()) {
    const lineNumber = index + 1
    const line = rawLine.trim()
    if (!line) continue

    const heading = line.match(/^([A-Za-zÀ-ÿ]+)\s+(20\d{2})$/)
    if (heading) {
      const error = finishPending()
      if (error) return { ok: false, error }
      currentYear = heading[2]!
      continue
    }

    const dateMatch = line.match(/^💿\s*(\d{1,2})\s+([A-Za-zÀ-ÿ]+)(?:\s+(20\d{2}))?$/)
    if (dateMatch) {
      const error = finishPending()
      if (error) return { ok: false, error }

      const month = MONTHS[normalizeMonth(dateMatch[2]!)]
      const year = dateMatch[3] ?? currentYear
      const day = Number.parseInt(dateMatch[1]!, 10)
      if (!month || !year || day < 1 || day > 31) {
        return {
          ok: false,
          error: `Data inválida na linha ${lineNumber}: ${line}.`,
        }
      }

      pending = {
        line: lineNumber,
        date: `${year}-${month}-${String(day).padStart(2, '0')}`,
      }
      continue
    }

    const titleMatch = line.match(/^title\s*:\s*(.+)$/i)
    if (titleMatch) {
      if (!pending) {
        return { ok: false, error: `Title sem data na linha ${lineNumber}.` }
      }
      pending.title = cleanField(titleMatch[1]!)
      continue
    }

    const artistMatch = line.match(/^artist\s*:\s*(.+)$/i)
    if (artistMatch) {
      if (!pending) {
        return { ok: false, error: `Artist sem data na linha ${lineNumber}.` }
      }
      pending.artist = cleanField(artistMatch[1]!)
    }
  }

  const error = finishPending()
  if (error) return { ok: false, error }
  if (releases.length === 0) {
    return {
      ok: false,
      error:
        'Nenhum lançamento válido encontrado. Use mês/ano, 💿 data, Title e Artist.',
    }
  }

  return { ok: true, releases }
}

function normalizeMonth(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase()
}

function cleanField(value: string): string {
  return value
    .trim()
    .replace(/^(?:\*{1,2}|_{1,2})(.*?)(?:\*{1,2}|_{1,2})$/, '$1')
    .trim()
}
