import { CONTENT, type Lang } from './index.js'
import type { DynamicContentKey } from './keys.js'
import { getContentItem } from './store.js'
import type { ChatPlatform } from '../core/commands.js'

export function getContentText(
  key: DynamicContentKey,
  language: Lang,
  platform: ChatPlatform
): string {
  const item = getContentItem(key, language)
  if (item) {
    if (platform === 'discord' && item.discordText) return item.discordText
    return item.text
  }

  return getStaticContentText(key, language)
}

export function getStaticContentText(
  key: DynamicContentKey,
  language: Lang
): string {
  return CONTENT[language][key]
}
