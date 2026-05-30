/**
 * Configuração do Drizzle Kit — drizzle.config.ts
 *
 * Usado pelos comandos:
 *   npm run db:generate  → lê o schema e gera arquivos SQL de migration em migrations/
 *   npm run db:migrate   → aplica as migrations pendentes no banco
 *
 * Não é importado pelo bot em produção — é exclusivo do tooling de desenvolvimento.
 */

import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'

// DATABASE_URL no .env tem o prefixo "file:" (ex: file:./data/spectro.db).
// O drizzle-kit precisa só do caminho, sem o prefixo.
const dbUrl = process.env['DATABASE_URL'] ?? 'file:./data/spectro.db'
const dbPath = dbUrl.replace('file:', '')

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './migrations',
  dialect: 'sqlite',
  dbCredentials: {
    url: dbPath,
  },
})
