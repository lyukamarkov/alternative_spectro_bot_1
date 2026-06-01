/**
 * Utilitario de artistas -- src/modules/artists/utils.ts
 *
 * Extrai nomes de artistas de uma string com multiplos nomes.
 * Suporta separadores: virgula, & e "and".
 */

/**
 * Divide uma string de artistas nos separadores comuns.
 * Ex: "FNYX, QUISSAK" -> ["FNYX", "QUISSAK"]
 * Ex: "DJ EVTN 7 & DJ BABAPIRO" -> ["DJ EVTN 7", "DJ BABAPIRO"]
 */
export function parseArtistNames(artistStr: string): string[] {
  return artistStr
    .split(/,|&|\band\b/i)
    .map((s) => s.trim())
    .filter(Boolean)
}
