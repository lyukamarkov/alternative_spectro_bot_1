export const DYNAMIC_CONTENT_KEYS = [
  'about',
  'rules',
  'links',
  'playlist',
  'labelrules',
  'levels',
  'roles',
] as const

export type DynamicContentKey = (typeof DYNAMIC_CONTENT_KEYS)[number]

export function isDynamicContentKey(value: string): value is DynamicContentKey {
  return DYNAMIC_CONTENT_KEYS.includes(value as DynamicContentKey)
}

export function listDynamicContentKeys(): string {
  return DYNAMIC_CONTENT_KEYS.join(', ')
}
