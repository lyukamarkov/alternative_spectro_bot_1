import { describe, expect, it } from 'vitest'

import {
  BR_DDDS,
  formatDddList,
  getDddInfo,
  getDddsByRegion,
  getDddsByUf,
  isValidDdd,
} from './brDdds.js'

describe('brDdds', () => {
  it('contains all 67 official Brazilian ANATEL DDDs with exact regional counts', () => {
    expect(BR_DDDS).toHaveLength(67)

    const uniqueDdds = new Set(BR_DDDS.map((item) => item.ddd))
    expect(uniqueDdds.size).toBe(67)

    const byRegion = getDddsByRegion()
    expect(byRegion.Sudeste).toHaveLength(21)
    expect(byRegion.Sul).toHaveLength(13)
    expect(byRegion['Centro-Oeste']).toHaveLength(6)
    expect(byRegion.Norte).toHaveLength(10)
    expect(byRegion.Nordeste).toHaveLength(17)
  })

  it('validates real DDDs and rejects invalid codes', () => {
    expect(isValidDdd('61')).toBe(true)
    expect(isValidDdd('11')).toBe(true)
    expect(isValidDdd('99')).toBe(true)
    expect(getDddInfo('61')).toMatchObject({
      ddd: '61',
      uf: 'DF',
      estado: 'Distrito Federal',
      regiao: 'Centro-Oeste',
    })

    expect(isValidDdd('00')).toBe(false)
    expect(isValidDdd('20')).toBe(false)
    expect(isValidDdd('25')).toBe(false)
    expect(isValidDdd('90')).toBe(false)
    expect(isValidDdd('611')).toBe(false)
    expect(getDddInfo('00')).toBeUndefined()
  })

  it('filters DDDs by UF case-insensitively and formats lists', () => {
    const dfDdds = getDddsByUf('df')
    expect(dfDdds.map((d) => d.ddd)).toEqual(['61'])

    const spDdds = getDddsByUf('SP')
    expect(spDdds).toHaveLength(9)

    expect(formatDddList('go')).toContain('62, 64')
    expect(formatDddList('XX')).toContain('Nenhum DDD encontrado')
    expect(formatDddList()).toContain('67 códigos ANATEL')
  })
})
