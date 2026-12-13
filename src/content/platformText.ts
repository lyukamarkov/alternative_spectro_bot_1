import type { ChatPlatform } from '../core/commands.js'

const DISCORD_OPERATIONAL_REPLACEMENTS: Array<[string, string]> = [
  ['the group language', 'the chat language'],
  ['The group language', 'The chat language'],
  ['for this group', 'for this chat'],
  ['For this group', 'For this chat'],
  ['in this group', 'in this chat'],
  ['In this group', 'In this chat'],
  ['this group', 'this chat'],
  ['This group', 'This chat'],
  ['idioma del grupo', 'idioma del chat'],
  ['del grupo', 'del chat'],
  ['Del grupo', 'Del chat'],
  ['para este grupo', 'para este chat'],
  ['Para este grupo', 'Para este chat'],
  ['en este grupo', 'en este chat'],
  ['En este grupo', 'En este chat'],
  ['este grupo', 'este chat'],
  ['Este grupo', 'Este chat'],
  ['idioma do grupo', 'idioma do chat'],
  ['para este grupo', 'para este chat'],
  ['Para este grupo', 'Para este chat'],
  ['neste grupo', 'neste chat'],
  ['Neste grupo', 'Neste chat'],
  ['do grupo', 'do chat'],
  ['Do grupo', 'Do chat'],
]

export function formatOperationalTextForPlatform(
  text: string,
  platform: ChatPlatform
): string {
  if (platform !== 'discord') return text

  return DISCORD_OPERATIONAL_REPLACEMENTS.reduce(
    (current, [from, to]) => current.split(from).join(to),
    text
  )
}
