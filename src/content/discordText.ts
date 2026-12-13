export function normalizeDiscordTextForWhatsApp(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*/g, '*$1*')
    .replace(/__(?!\s)([^_\n]+?)(?<!\s)__/g, '_$1_')
    .replace(/<@!?(\d+)>/g, '@$1')
    .replace(/<@&(\d+)>/g, '@$1')
    .replace(/<#(\d+)>/g, '#$1')
    .trim()
}
