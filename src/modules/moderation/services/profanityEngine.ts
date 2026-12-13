/**
 * Motor de Deteccao Anti-Palavrao e Canonizacao de Texto
 * src/modules/moderation/services/profanityEngine.ts
 *
 * Executa normalizacao multi-fase (leetspeak, de-obfuscation, deduplicacao)
 * e verificacao deterministica com word boundaries e whitelist.
 */

import { eq } from 'drizzle-orm'
import { db } from '../../../db/index.js'
import { profanityWords } from '../../../db/schema.js'

// ---------------------------------------------------------------------------
// Dicionario padrao de termos ofensivos
// ---------------------------------------------------------------------------

export const DEFAULT_BAD_WORDS: string[] = [
  // Portugues - Palavroes e ofensas comuns
  'porra',
  'caralho',
  'puta',
  'putaria',
  'arrombado',
  'arrombada',
  'buceta',
  'bucetao',
  'cuzao',
  'foder',
  'fodase',
  'fodeu',
  'fudido',
  'fudida',
  'pica',
  'cacete',
  'merda',
  'desgraca',
  'vagabundo',
  'vagabunda',
  'piranha',
  'vadia',
  'bicha',
  'boiola',
  'viado',
  'viadinho',
  'traveco',

  // Siglas e abreviacoes comuns
  'fdp',
  'pqp',
  'vtnc',
  'krl',
  'krlh',
  'vsf',
  'tmnc',
  'pnc',

  // Espanhol e Ingles comuns
  'mierda',
  'puto',
  'cabron',
  'fuck',
  'bitch',
  'asshole',
  'motherfucker',
  'nigger',
  'faggot',
]

// ---------------------------------------------------------------------------
// Whitelist padrao de palavras legitimas (protecao contra Efeito Scunthorpe)
// ---------------------------------------------------------------------------

export const DEFAULT_WHITELIST: string[] = [
  'computador',
  'computadores',
  'computacao',
  'discutir',
  'discussao',
  'curso',
  'cursos',
  'circuito',
  'circuitos',
  'escudo',
  'escudos',
  'imputacao',
  'disputa',
  'disputar',
  'picante',
  'mercadinho',
  'reputacao',
  'deputado',
  'deputados',
]

// Cache em memoria de termos customizados cadastrados no banco
let customBadWordsCache: Set<string> | null = null

/**
 * Carrega palavras customizadas do banco de dados para o cache
 */
export async function loadCustomBadwords(): Promise<Set<string>> {
  try {
    const rows = await db.select().from(profanityWords)
    customBadWordsCache = new Set(rows.map((r) => r.word.toLowerCase()))
    return customBadWordsCache
  } catch {
    customBadWordsCache = new Set()
    return customBadWordsCache
  }
}

/**
 * Adiciona uma nova palavra a lista dinamica no banco
 */
export async function addCustomBadword(
  word: string,
  createdBy: string,
  language: 'all' | 'br' | 'es' | 'us' = 'all',
  severity = 1
): Promise<boolean> {
  const cleanWord = word.trim().toLowerCase()
  if (!cleanWord) return false

  try {
    const now = new Date()
    await db
      .insert(profanityWords)
      .values({
        word: cleanWord,
        language,
        severity,
        createdBy,
        createdAt: now,
      })
      .onConflictDoNothing()

    if (!customBadWordsCache) {
      customBadWordsCache = new Set()
    }
    customBadWordsCache.add(cleanWord)
    return true
  } catch {
    return false
  }
}

/**
 * Remove uma palavra da lista dinamica
 */
export async function deleteCustomBadword(word: string): Promise<boolean> {
  const cleanWord = word.trim().toLowerCase()
  try {
    await db.delete(profanityWords).where(eq(profanityWords.word, cleanWord))
    if (customBadWordsCache) {
      customBadWordsCache.delete(cleanWord)
    }
    return true
  } catch {
    return false
  }
}

/**
 * Lista todas as palavras customizadas cadastradas
 */
export async function listCustomBadwords(): Promise<string[]> {
  if (!customBadWordsCache) {
    await loadCustomBadwords()
  }
  return Array.from(customBadWordsCache ?? [])
}

// ---------------------------------------------------------------------------
// Normalizacao de Texto (Anti-Evasao)
// ---------------------------------------------------------------------------

/**
 * Traduz caracteres de Leetspeak comuns em texto alfabetico
 */
export function translateLeetspeak(text: string): string {
  return text
    .replace(/0/g, 'o')
    .replace(/[!|](?=[a-z0-9])/gi, 'i')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/[4@]/g, 'a')
    .replace(/[5$]/g, 's')
    .replace(/7/g, 't')
}

/**
 * Remove acentos e diacriticos Unicode
 */
export function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

/**
 * Deduplica caracteres repetidos 2 ou mais vezes, preservando 'rr' e 'ss' entre vogais
 */
export function collapseRepeatedLetters(text: string): string {
  return text.replace(/([a-z0-9])\1{2,}/gi, (match, char, offset, fullStr) => {
    const lowerChar = char.toLowerCase()
    if (lowerChar === 'r' || lowerChar === 's') {
      const prevChar = offset > 0 ? fullStr[offset - 1]?.toLowerCase() : ''
      const nextChar =
        offset + match.length < fullStr.length
          ? fullStr[offset + match.length]?.toLowerCase()
          : ''
      const vowels = 'aeiou'
      if (vowels.includes(prevChar) && vowels.includes(nextChar)) {
        return lowerChar + lowerChar
      }
    }
    return char
  })
}

/**
 * Remove caracteres de pontuacao e separadores isolados entre letras (ex: p.o.r.r.a -> porra, p o r r a -> porra)
 */
export function removeSpacedSeparators(text: string): string {
  let res = text.replace(
    /([a-z0-9])[\s]*[._\-~*#\/\\+=][\s._\-~*#\/\\+=]*(?=[a-z0-9])/gi,
    '$1'
  )
  res = res.replace(/\b([a-z0-9])(?:\s+([a-z0-9])){2,}\b/gi, (match) =>
    match.replace(/\s+/g, '')
  )
  return res
}

/**
 * Executa a canonizacao completa do texto para deteccao
 */
export function normalizeText(text: string): string {
  let normalized = text.toLowerCase()
  normalized = stripAccents(normalized)
  normalized = translateLeetspeak(normalized)
  normalized = collapseRepeatedLetters(normalized)
  return normalized
}

// ---------------------------------------------------------------------------
// Inspecao de Profanidade
// ---------------------------------------------------------------------------

export interface ProfanityCheckResult {
  isProfane: boolean
  matchedWord?: string
}

/**
 * Verifica se o texto contem palavras de baixo calao
 */
export function checkProfanity(
  rawText: string,
  extraWords: string[] = []
): ProfanityCheckResult {
  if (!rawText || !rawText.trim()) {
    return { isProfane: false }
  }

  // 1. Gera versoes de analise
  const normalizedText = normalizeText(rawText)
  const compactText = removeSpacedSeparators(normalizedText)

  // 2. Monta conjunto de palavras a testar
  const allBadWords = new Set<string>([
    ...DEFAULT_BAD_WORDS,
    ...(customBadWordsCache ? Array.from(customBadWordsCache) : []),
    ...extraWords.map((w) => w.toLowerCase()),
  ])

  // 3. Testa no texto normalizado com fronteiras lexicais
  for (const badWord of allBadWords) {
    if (!badWord) continue

    // Verifica se a palavra proibida esta na whitelist de falsos positivos
    // (ex: "curso" nao deve disparar se alguem escrever "curso")
    const regex = new RegExp(`(^|\\b|[^a-z0-9])${badWord}($|\\b|[^a-z0-9])`, 'i')

    if (regex.test(normalizedText) || regex.test(compactText)) {
      // Checa se a palavra encontrada e na verdade um falso positivo legitimo
      const isWhitelisted = DEFAULT_WHITELIST.some((white) => {
        const whiteRegex = new RegExp(`\\b${white}\\b`, 'i')
        return (
          whiteRegex.test(normalizedText) &&
          !new RegExp(`\\b${badWord}\\b`, 'i').test(white)
        )
      })

      // Se o termo encontrado estiver dentro de uma palavra da whitelist, ignoramos
      const wordsInText = normalizedText.split(/[^a-z0-9]+/).filter(Boolean)
      const exactMatch = wordsInText.includes(badWord)

      if (exactMatch) {
        return { isProfane: true, matchedWord: badWord }
      }

      const wordsInCompact = compactText.split(/[^a-z0-9]+/).filter(Boolean)
      const compactMatch = wordsInCompact.includes(badWord)
      if (compactMatch && !isWhitelisted) {
        return { isProfane: true, matchedWord: badWord }
      }
    }
  }

  return { isProfane: false }
}
