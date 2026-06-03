/**
 * Validacao de variaveis de ambiente -- src/config/env.ts
 *
 * Carrega o .env e valida cada variavel usando Zod.
 * Se alguma variavel obrigatoria estiver ausente ou invalida,
 * o bot recusa iniciar com uma mensagem clara de erro.
 *
 * Regra: nunca acesse process.env diretamente no resto do codigo.
 * Sempre importe env daqui.
 */

import { config } from 'dotenv'
import { z } from 'zod'

config()

const commaList = z
  .string()
  .default('')
  .transform((s) => s.split(',').map((n) => n.trim()).filter(Boolean))

const booleanFlag = z
  .string()
  .default('false')
  .transform((value) => {
    const normalized = value.trim().toLowerCase()
    return normalized === 'true' || normalized === '1' || normalized === 'yes' || normalized === 'on'
  })

const envSchema = z
  .object({
    // Ambiente
    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),
    LOG_LEVEL: z
      .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal'])
      .default('info'),

    // Grupo e permissoes
    RUZ_GROUP_ID: z.string().default(''),
    BOT_OWNERS: z
      .string()
      .min(1, 'BOT_OWNERS precisa ter pelo menos um numero')
      .transform((s) => s.split(',').map((n) => n.trim()).filter(Boolean)),
    BOT_ADMINS: commaList,
    BOT_PREFIX: z.string().default('!'),

    // Operacao
    TIMEZONE: z.string().default('America/Sao_Paulo'),

    // Cliente WhatsApp
    WA_CLIENT: z.enum(['baileys', 'mock']).default('baileys'),
    PAIRING_METHOD: z.enum(['qr', 'code']).default('code'),
    BOT_PHONE: z.string().optional(),

    // Cliente Discord
    DISCORD_ENABLED: booleanFlag,
    DISCORD_TOKEN: z.string().default(''),
    DISCORD_GUILD_ID: z.string().default(''),
    DISCORD_CHANNEL_IDS: commaList,
    DISCORD_OWNER_IDS: commaList,
    DISCORD_ADMIN_IDS: commaList,
    DISCORD_ADMIN_ROLE_IDS: commaList,

    // Banco de dados
    DATABASE_URL: z.string().default('file:./data/spectro.db'),

    // Rate limit
    RATE_LIMIT_PER_JID_PER_MIN: z.coerce.number().int().positive().default(10),
    RATE_LIMIT_OUTBOUND_PER_MIN: z.coerce.number().int().positive().default(30),

    // Scheduler: hora de notificacao de releases (no timezone configurado)
    RELEASE_NOTIFY_HOUR: z.coerce
      .number()
      .int()
      .min(0)
      .max(23)
      .default(0),

    // Scheduler: hora de divulgacao automatica de links (no timezone configurado)
    PROMO_HOUR: z.coerce
      .number()
      .int()
      .min(0)
      .max(23)
      .default(18),

    // Anti-ban: janela horaria
    AUTOMATED_MESSAGES_START_HOUR: z.coerce
      .number()
      .int()
      .min(0)
      .max(23)
      .default(8),
    AUTOMATED_MESSAGES_END_HOUR: z.coerce
      .number()
      .int()
      .min(0)
      .max(23)
      .default(23),

    // Anti-ban: jitter de saida
    OUTBOUND_JITTER_MIN_MS: z.coerce.number().int().positive().default(2000),
    OUTBOUND_JITTER_MAX_MS: z.coerce.number().int().positive().default(5000),

    // Anti-ban: simulacao de "digitando..."
    COMPOSING_PRESENCE_MIN_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(1000),
    COMPOSING_PRESENCE_MAX_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(2500),
  })
  .refine(
    (data) => data.PAIRING_METHOD !== 'code' || !!data.BOT_PHONE,
    {
      message:
        'BOT_PHONE e obrigatorio quando PAIRING_METHOD=code. ' +
        'Preencha com o numero do chip do bot (ex: 5511999999999).',
      path: ['BOT_PHONE'],
    }
  )
  .refine(
    (data) => !data.DISCORD_ENABLED || data.DISCORD_TOKEN.length > 0,
    {
      message: 'DISCORD_TOKEN e obrigatorio quando DISCORD_ENABLED=true.',
      path: ['DISCORD_TOKEN'],
    }
  )
  .refine(
    (data) => !data.DISCORD_ENABLED || data.DISCORD_GUILD_ID.length > 0,
    {
      message: 'DISCORD_GUILD_ID e obrigatorio quando DISCORD_ENABLED=true.',
      path: ['DISCORD_GUILD_ID'],
    }
  )

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('\nErro nas variaveis de ambiente -- o bot nao vai iniciar.\n')
  for (const issue of parsed.error.issues) {
    const path = issue.path.join('.')
    console.error(`  - ${path}: ${issue.message}`)
  }
  console.error('\nVerifique seu arquivo .env e tente novamente.\n')
  process.exit(1)
}

export const env = parsed.data

export type Env = typeof env
