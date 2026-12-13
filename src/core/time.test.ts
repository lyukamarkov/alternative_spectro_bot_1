import { describe, expect, it } from 'vitest'

import {
  getDateInTimezone,
  getHourInTimezone,
  isHourWithinWindow,
} from './time.js'

describe('time helpers', () => {
  it('formats dates in the configured timezone instead of UTC', () => {
    const date = new Date('2026-06-04T02:30:00.000Z')

    expect(getDateInTimezone('America/Sao_Paulo', date)).toBe('2026-06-03')
    expect(getDateInTimezone('UTC', date)).toBe('2026-06-04')
  })

  it('reads the hour in the configured timezone', () => {
    const date = new Date('2026-06-04T02:30:00.000Z')

    expect(getHourInTimezone('America/Sao_Paulo', date)).toBe(23)
    expect(getHourInTimezone('UTC', new Date('2026-06-04T00:30:00.000Z'))).toBe(
      0
    )
  })

  it('supports normal and overnight active windows', () => {
    expect(isHourWithinWindow(10, 8, 23)).toBe(true)
    expect(isHourWithinWindow(23, 8, 23)).toBe(false)
    expect(isHourWithinWindow(23, 22, 6)).toBe(true)
    expect(isHourWithinWindow(12, 22, 6)).toBe(false)
  })
})
