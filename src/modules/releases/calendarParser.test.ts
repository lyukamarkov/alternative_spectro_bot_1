import { describe, expect, it } from 'vitest'

import { parseReleaseCalendar } from './calendarParser.js'

describe('parseReleaseCalendar', () => {
  it('parses the canonical calendar format used in Discord', () => {
    const result = parseReleaseCalendar(
      `JULY 2026\n\n` +
        `💿 02 July\n` +
        `Title: **Dark for Me**\n` +
        `Artist: Kiesky\n\n` +
        `💿 03 July\n` +
        `Title: MONTAGEM SUCCESSION\n` +
        `Artist: FNYX, mrqge, SPHINX`
    )

    expect(result).toEqual({
      ok: true,
      releases: [
        { date: '2026-07-02', title: 'Dark for Me', artist: 'Kiesky' },
        {
          date: '2026-07-03',
          title: 'MONTAGEM SUCCESSION',
          artist: 'FNYX, mrqge, SPHINX',
        },
      ],
    })
  })

  it('accepts Portuguese and Spanish month names', () => {
    const result = parseReleaseCalendar(
      `AGOSTO 2026\n` +
        `💿 01 agosto\n` +
        `Title: Faixa BR\n` +
        `Artist: Artista BR\n\n` +
        `💿 02 septiembre\n` +
        `Title: Tema ES\n` +
        `Artist: Artista ES`
    )

    expect(result).toEqual({
      ok: true,
      releases: [
        { date: '2026-08-01', title: 'Faixa BR', artist: 'Artista BR' },
        { date: '2026-09-02', title: 'Tema ES', artist: 'Artista ES' },
      ],
    })
  })

  it('rejects incomplete releases without changing a partial result', () => {
    expect(
      parseReleaseCalendar(`JULY 2026\n💿 02 July\nTitle: Missing Artist`)
    ).toEqual({
      ok: false,
      error: 'Lançamento iniciado na linha 2 precisa de Title e Artist.',
    })
  })
})
