/**
 * Conexão com o banco de dados — src/db/index.ts
 *
 * Abre o arquivo SQLite, aplica as migrations pendentes automaticamente
 * e exporta a instância `db` para uso no resto do código.
 *
 * Por que SQLite?
 *   - Zero configuração de servidor
 *   - Funciona em dev (Windows) e prod (VPS Linux) sem mudança
 *   - Para o volume de um bot de grupo, é mais que suficiente
 *
 * Por que WAL mode?
 *   - WAL (Write-Ahead Logging) permite leituras simultâneas enquanto
 *     uma escrita está em progresso — melhor performance no geral
 */

import { mkdirSync } from 'node:fs'
import path from 'node:path'

import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'

import { env } from '../config/env.js'
import * as schema from './schema.js'

// ---------------------------------------------------------------------------
// Preparar diretório e arquivo do banco
// ---------------------------------------------------------------------------

// DATABASE_URL tem o prefixo "file:" — extraímos só o caminho
const dbPath = env.DATABASE_URL.replace('file:', '')

// Garante que a pasta data/ exista antes de abrir o arquivo
const dbDir = path.dirname(path.resolve(dbPath))
mkdirSync(dbDir, { recursive: true })

// ---------------------------------------------------------------------------
// Abrir conexão
// ---------------------------------------------------------------------------

const sqlite = new Database(dbPath)

// WAL mode: melhor performance para leituras concorrentes
sqlite.pragma('journal_mode = WAL')

// Respeitar foreign keys (bom hábito, mesmo que ainda não as usemos)
sqlite.pragma('foreign_keys = ON')

// ---------------------------------------------------------------------------
// Aplicar migrations pendentes automaticamente
//
// Toda vez que o bot inicia, o Drizzle verifica se há migrations novas
// em migrations/ que ainda não foram aplicadas no banco.
// Se houver, aplica. Se não houver, não faz nada.
// ---------------------------------------------------------------------------

const migrationsFolder = path.join(process.cwd(), 'migrations')

migrate(drizzle(sqlite), { migrationsFolder })

// ---------------------------------------------------------------------------
// Exportar instância tipada
// ---------------------------------------------------------------------------

export const db = drizzle(sqlite, { schema })

export type DB = typeof db
