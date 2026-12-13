/**
 * Catalogo oficial dos 67 DDDs brasileiros (ANATEL) -- src/modules/outreach/services/brDdds.ts
 */

export type BrRegion =
  | 'Sudeste'
  | 'Sul'
  | 'Centro-Oeste'
  | 'Norte'
  | 'Nordeste'

export interface BrDddInfo {
  ddd: string
  uf: string
  estado: string
  regiao: BrRegion
}

export const BR_DDDS: readonly BrDddInfo[] = [
  // Sudeste (21)
  { ddd: '11', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste' },
  { ddd: '12', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste' },
  { ddd: '13', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste' },
  { ddd: '14', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste' },
  { ddd: '15', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste' },
  { ddd: '16', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste' },
  { ddd: '17', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste' },
  { ddd: '18', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste' },
  { ddd: '19', uf: 'SP', estado: 'São Paulo', regiao: 'Sudeste' },
  { ddd: '21', uf: 'RJ', estado: 'Rio de Janeiro', regiao: 'Sudeste' },
  { ddd: '22', uf: 'RJ', estado: 'Rio de Janeiro', regiao: 'Sudeste' },
  { ddd: '24', uf: 'RJ', estado: 'Rio de Janeiro', regiao: 'Sudeste' },
  { ddd: '27', uf: 'ES', estado: 'Espírito Santo', regiao: 'Sudeste' },
  { ddd: '28', uf: 'ES', estado: 'Espírito Santo', regiao: 'Sudeste' },
  { ddd: '31', uf: 'MG', estado: 'Minas Gerais', regiao: 'Sudeste' },
  { ddd: '32', uf: 'MG', estado: 'Minas Gerais', regiao: 'Sudeste' },
  { ddd: '33', uf: 'MG', estado: 'Minas Gerais', regiao: 'Sudeste' },
  { ddd: '34', uf: 'MG', estado: 'Minas Gerais', regiao: 'Sudeste' },
  { ddd: '35', uf: 'MG', estado: 'Minas Gerais', regiao: 'Sudeste' },
  { ddd: '37', uf: 'MG', estado: 'Minas Gerais', regiao: 'Sudeste' },
  { ddd: '38', uf: 'MG', estado: 'Minas Gerais', regiao: 'Sudeste' },

  // Sul (13)
  { ddd: '41', uf: 'PR', estado: 'Paraná', regiao: 'Sul' },
  { ddd: '42', uf: 'PR', estado: 'Paraná', regiao: 'Sul' },
  { ddd: '43', uf: 'PR', estado: 'Paraná', regiao: 'Sul' },
  { ddd: '44', uf: 'PR', estado: 'Paraná', regiao: 'Sul' },
  { ddd: '45', uf: 'PR', estado: 'Paraná', regiao: 'Sul' },
  { ddd: '46', uf: 'PR', estado: 'Paraná', regiao: 'Sul' },
  { ddd: '47', uf: 'SC', estado: 'Santa Catarina', regiao: 'Sul' },
  { ddd: '48', uf: 'SC', estado: 'Santa Catarina', regiao: 'Sul' },
  { ddd: '49', uf: 'SC', estado: 'Santa Catarina', regiao: 'Sul' },
  { ddd: '51', uf: 'RS', estado: 'Rio Grande do Sul', regiao: 'Sul' },
  { ddd: '53', uf: 'RS', estado: 'Rio Grande do Sul', regiao: 'Sul' },
  { ddd: '54', uf: 'RS', estado: 'Rio Grande do Sul', regiao: 'Sul' },
  { ddd: '55', uf: 'RS', estado: 'Rio Grande do Sul', regiao: 'Sul' },

  // Centro-Oeste (6)
  { ddd: '61', uf: 'DF', estado: 'Distrito Federal', regiao: 'Centro-Oeste' },
  { ddd: '62', uf: 'GO', estado: 'Goiás', regiao: 'Centro-Oeste' },
  { ddd: '64', uf: 'GO', estado: 'Goiás', regiao: 'Centro-Oeste' },
  { ddd: '65', uf: 'MT', estado: 'Mato Grosso', regiao: 'Centro-Oeste' },
  { ddd: '66', uf: 'MT', estado: 'Mato Grosso', regiao: 'Centro-Oeste' },
  { ddd: '67', uf: 'MS', estado: 'Mato Grosso do Sul', regiao: 'Centro-Oeste' },

  // Norte (10)
  { ddd: '63', uf: 'TO', estado: 'Tocantins', regiao: 'Norte' },
  { ddd: '68', uf: 'AC', estado: 'Acre', regiao: 'Norte' },
  { ddd: '69', uf: 'RO', estado: 'Rondônia', regiao: 'Norte' },
  { ddd: '91', uf: 'PA', estado: 'Pará', regiao: 'Norte' },
  { ddd: '93', uf: 'PA', estado: 'Pará', regiao: 'Norte' },
  { ddd: '94', uf: 'PA', estado: 'Pará', regiao: 'Norte' },
  { ddd: '92', uf: 'AM', estado: 'Amazonas', regiao: 'Norte' },
  { ddd: '97', uf: 'AM', estado: 'Amazonas', regiao: 'Norte' },
  { ddd: '95', uf: 'RR', estado: 'Roraima', regiao: 'Norte' },
  { ddd: '96', uf: 'AP', estado: 'Amapá', regiao: 'Norte' },

  // Nordeste (17)
  { ddd: '71', uf: 'BA', estado: 'Bahia', regiao: 'Nordeste' },
  { ddd: '73', uf: 'BA', estado: 'Bahia', regiao: 'Nordeste' },
  { ddd: '74', uf: 'BA', estado: 'Bahia', regiao: 'Nordeste' },
  { ddd: '75', uf: 'BA', estado: 'Bahia', regiao: 'Nordeste' },
  { ddd: '77', uf: 'BA', estado: 'Bahia', regiao: 'Nordeste' },
  { ddd: '79', uf: 'SE', estado: 'Sergipe', regiao: 'Nordeste' },
  { ddd: '81', uf: 'PE', estado: 'Pernambuco', regiao: 'Nordeste' },
  { ddd: '87', uf: 'PE', estado: 'Pernambuco', regiao: 'Nordeste' },
  { ddd: '82', uf: 'AL', estado: 'Alagoas', regiao: 'Nordeste' },
  { ddd: '83', uf: 'PB', estado: 'Paraíba', regiao: 'Nordeste' },
  { ddd: '84', uf: 'RN', estado: 'Rio Grande do Norte', regiao: 'Nordeste' },
  { ddd: '85', uf: 'CE', estado: 'Ceará', regiao: 'Nordeste' },
  { ddd: '88', uf: 'CE', estado: 'Ceará', regiao: 'Nordeste' },
  { ddd: '86', uf: 'PI', estado: 'Piauí', regiao: 'Nordeste' },
  { ddd: '89', uf: 'PI', estado: 'Piauí', regiao: 'Nordeste' },
  { ddd: '98', uf: 'MA', estado: 'Maranhão', regiao: 'Nordeste' },
  { ddd: '99', uf: 'MA', estado: 'Maranhão', regiao: 'Nordeste' },
] as const

const DDD_MAP = new Map<string, BrDddInfo>(
  BR_DDDS.map((item) => [item.ddd, item])
)

const REGION_ORDER: readonly BrRegion[] = [
  'Sudeste',
  'Sul',
  'Centro-Oeste',
  'Norte',
  'Nordeste',
]

export function normalizeDdd(input: string): string {
  return input.trim().replace(/\D/g, '')
}

export function isValidDdd(ddd: string): boolean {
  return DDD_MAP.has(normalizeDdd(ddd))
}

export function getDddInfo(ddd: string): BrDddInfo | undefined {
  return DDD_MAP.get(normalizeDdd(ddd))
}

export function getDddsByUf(uf: string): BrDddInfo[] {
  const cleanUf = uf.trim().toUpperCase()
  if (!cleanUf) return []
  return BR_DDDS.filter((item) => item.uf === cleanUf)
}

export function getDddsByRegion(): Record<BrRegion, BrDddInfo[]> {
  const grouped: Record<BrRegion, BrDddInfo[]> = {
    Sudeste: [],
    Sul: [],
    'Centro-Oeste': [],
    Norte: [],
    Nordeste: [],
  }
  for (const item of BR_DDDS) {
    grouped[item.regiao].push(item)
  }
  return grouped
}

export function formatDddList(uf?: string): string {
  if (uf?.trim()) {
    const cleanUf = uf.trim().toUpperCase()
    const matches = getDddsByUf(cleanUf)
    if (matches.length === 0) {
      return `Nenhum DDD encontrado para a UF *${cleanUf}*. Use uma sigla válida (ex: SP, RJ, DF, GO).`
    }
    const codes = matches.map((m) => m.ddd).join(', ')
    return `*DDDs de ${matches[0]!.estado} (${cleanUf}):* ${codes}`
  }

  const grouped = getDddsByRegion()
  const lines = [`*DDDs do Brasil (${BR_DDDS.length} códigos ANATEL)*`, '']

  for (const region of REGION_ORDER) {
    const items = grouped[region]
    const byUf = new Map<string, string[]>()
    for (const item of items) {
      const list = byUf.get(item.uf) ?? []
      list.push(item.ddd)
      byUf.set(item.uf, list)
    }
    const ufParts = Array.from(byUf.entries()).map(
      ([stateUf, codes]) => `${stateUf}: ${codes.join(', ')}`
    )
    lines.push(`*${region} (${items.length}):* ${ufParts.join(' | ')}`)
  }

  return lines.join('\n')
}
