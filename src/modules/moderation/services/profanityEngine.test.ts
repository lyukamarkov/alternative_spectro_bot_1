import { describe, expect, it } from 'vitest'
import {
  checkProfanity,
  collapseRepeatedLetters,
  normalizeText,
  removeSpacedSeparators,
  translateLeetspeak,
} from './profanityEngine.js'

describe('profanityEngine', () => {
  describe('normalization pipeline', () => {
    it('translates leetspeak characters to latin alphabet', () => {
      expect(translateLeetspeak('p0rr4')).toBe('porra')
      expect(translateLeetspeak('c@r@lh0')).toBe('caralho')
      expect(translateLeetspeak('f!lh0')).toBe('filho')
      expect(translateLeetspeak('t3st3')).toBe('teste')
    })

    it('collapses repeated letters down to double', () => {
      expect(collapseRepeatedLetters('poooorrrrraaaaa')).toBe('porra')
      expect(collapseRepeatedLetters('caaaaraaalhooo')).toBe('caralho')
    })

    it('removes spaced separators between single letters', () => {
      expect(removeSpacedSeparators('p.o.r.r.a')).toBe('porra')
      expect(removeSpacedSeparators('p_o_r_r_a')).toBe('porra')
      expect(removeSpacedSeparators('p o r r a')).toBe('porra')
      expect(removeSpacedSeparators('v.t.n.c')).toBe('vtnc')
    })

    it('normalizes full text correctly', () => {
      expect(normalizeText('P0RR4!')).toBe('porra!')
      expect(normalizeText('Cárálhó')).toBe('caralho')
      expect(normalizeText('p.o.r.r.a')).toBe('p.o.r.r.a')
    })
  })

  describe('profanity detection', () => {
    it('detects plain explicit words', () => {
      expect(checkProfanity('isso e uma porra mesmo').isProfane).toBe(true)
      expect(checkProfanity('que caralho de musica foda').isProfane).toBe(true)
      expect(checkProfanity('seu fdp').isProfane).toBe(true)
      expect(checkProfanity('vai vtnc').isProfane).toBe(true)
    })

    it('detects obfuscated profanities', () => {
      expect(checkProfanity('vai se p0rr4').isProfane).toBe(true)
      expect(checkProfanity('seu f.d.p').isProfane).toBe(true)
      expect(checkProfanity('isso e uma p.o.r.r.a').isProfane).toBe(true)
      expect(checkProfanity('que c@ralho').isProfane).toBe(true)
      expect(checkProfanity('poooorrrra').isProfane).toBe(true)
    })

    it('protects legitimate words from false positives (Scunthorpe effect)', () => {
      expect(checkProfanity('meu computador quebrou').isProfane).toBe(false)
      expect(checkProfanity('vamos discutir sobre a faixa').isProfane).toBe(false)
      expect(checkProfanity('estou fazendo um curso de producao').isProfane).toBe(false)
      expect(checkProfanity('o circuito eletronico').isProfane).toBe(false)
      expect(checkProfanity('comprar um escudo').isProfane).toBe(false)
      expect(checkProfanity('houve uma disputa sadia').isProfane).toBe(false)
    })

    it('allows normal clean conversation', () => {
      expect(checkProfanity('bom dia pessoal tudo bem?').isProfane).toBe(false)
      expect(checkProfanity('a nova track de phonk ficou incrivel!').isProfane).toBe(false)
      expect(checkProfanity('quando sai o lancamento no spotify?').isProfane).toBe(false)
      expect(checkProfanity('').isProfane).toBe(false)
      expect(checkProfanity('   ').isProfane).toBe(false)
    })

    it('detects extra custom words passed as parameters', () => {
      expect(checkProfanity('esse cara e um noob', ['noob']).isProfane).toBe(true)
      expect(checkProfanity('esse cara e legal', ['noob']).isProfane).toBe(false)
    })
  })
})
