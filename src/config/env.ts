/**
 * Validação de variáveis de ambiente — src/config/env.ts
 *
 * Este módulo carrega o arquivo `.env` e valida cada variável usando Zod.
 * Se alguma variável obrigatória estiver ausente ou com valor inválido,
 * o bot recusa iniciar imediatamente com uma mensagem clara de erro.
 *
 * Regra de ouro: nunca acesse `process.env` diretamente no resto do código.
 * Sempre importe `env` daqui — você terá tipos corretos e valores garantidos.
 *
 * Exemplo de uso:
 *   import { env } from './config/env.js'
 *   console.log(env.BOT_PREFIX) // string garantida
 */

import { config } from 'dotenv'
import { z } from 'zod'

// Carrega o .env antes de qualquer validação
config()

// ---------------------------------------------------------------------------
// Schema de validação
// ---------------------------------------------------------------------------

const envSchema = z
  .object({
    // Ambiente
    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),
    LOG_LEVEL: z
      .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal'])
      .default('info'),

    // Grupo e permissões
    RUZ_GROUP_ID: z
      .string()
      .min(1, 'RUZ_GROUP_ID não pode estar vazio'),
    BOT_OWNERS: z
      .string()
      .min(1, 'BOT_OWNERS precisa ter pelo menos um número')
      .transform((s) => s.split(',').map((n) => n.trim()).filter(Boolean)),
    BOT_ADMINS: z
      .string()
      .default('')
      .transform((s) => s.split(',').map((n) => n.trim()).filter(Boolean)),
    BOT_PREFIX: z.string().default('!'),

    // Operação
    TIMEZONE: z.string().default('America/Sao_Paulo'),

    // Cliente WhatsApp
    WA_CLIENT: z.enum(['baileys', 'mock']).default('baileys'),
    PAIRING_METHOD: z.enum(['qr', 'code']).default('code'),
    BOT_PHONE: z.string().optional(),

    // Banco de dados
    DATABASE_URL: z.string().default('file:./data/spectro.db'),

    // Rate limit
    RATE_LIMIT_PER_JID_PER_MIN: z.coerce.number().int().positive().default(10),
    RATE_LIMIT_OUTBOUND_PER_MIN: z.coerce.number().int().positive().default(30),

    // Anti-ban: janela horária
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

    // Anti-ban: jitter de saída
    OUTBOUND_JITTER_MIN_MS: z.coerce.number().int().positive().default(2000),
    OUTBOUND_JITTER_MAX_MS: z.coerce.number().int().positive().default(5000),

    // Anti-ban: simulação de "digitando..."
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
        'BOT_PHONE é obrigatório quando PAIRING_METHOD=code. ' +
        'Preencha com o número do chip do bot (ex: 5511999999999).',
      path: ['BOT_PHONE'],
    }
  )

// ---------------------------------------------------------------------------
// Execução da validação
// ---------------------------------------------------------------------------

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('\n❌ Erro nas variáveis de ambiente — o bot não vai iniciar.\n')
  for (const issue of parsed.error.issues) {
    const path = issue.path.join('.')
    console.error(`  • ${path}: ${issue.message}`)
  }
  console.error('\nVerifique seu arquivo .env e tente novamente.\n')
  process.exit(1)
}

export const env = parsed.data

// Tipo exportado para uso em outros módulos
export type Env = typeof env
