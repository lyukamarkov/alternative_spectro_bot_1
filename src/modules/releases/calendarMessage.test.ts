import { describe, expect, it } from 'vitest'

import { formatReleaseCalendarMessage } from './calendarMessage.js'

describe('formatReleaseCalendarMessage', () => {
  it('orders releases and formats the active language header', () => {
    const result = formatReleaseCalendarMessage('br', [
      { date: '2026-08-14', title: 'LOCKDOWN', artist: 'KYRA' },
      { date: '2026-08-01', title: 'EL RENO', artist: 'DJ RXSTH' },
    ])

    expect(result).toContain('*Próximos Lançamentos - Ruz Records*')
    expect(result.indexOf('EL RENO')).toBeLessThan(result.indexOf('LOCKDOWN'))
    expect(result).toContain('💿 *Aug 01* - EL RENO')
  })

  it('uses the localized empty-state message when the agenda is empty', () => {
    expect(formatReleaseCalendarMessage('br', [])).toBe(
      '*Próximos Lançamentos - Ruz Records*\n\nNenhum lançamento agendado nos próximos dias.'
    )
  })
})
