/**
 * Schema do banco de dados — src/db/schema.ts
 *
 * Define as tabelas do SQLite usando Drizzle ORM.
 * Cada tabela aqui vira uma migration SQL gerada pelo drizzle-kit.
 *
 * Regra: nunca altere uma coluna existente diretamente — sempre adicione
 * uma nova migration. Isso preserva o histórico de versões do banco.
 */

import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// ---------------------------------------------------------------------------
// Tabela: groups
//
// Registra quais grupos o bot está autorizado a operar.
// Por padrão, todos os grupos ficam bloqueados (enabled = false).
// Um dono precisa enviar !grupo on no grupo para ativá-lo.
// ---------------------------------------------------------------------------

export const groups = sqliteTable('groups', {
  id: integer('id').primaryKey({ autoIncrement: true }),

  // JID do grupo no formato WhatsApp (ex: 120363000000000000@g.us)
  jid: text('jid').notNull().unique(),

  // Nome do grupo — preenchido quando o bot é ativado no grupo
  name: text('name'),

  // true = bot opera normalmente | false = bot ignora mensagens do grupo
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(false),

  // Idioma padrao do grupo: 'us' (ingles), 'es' (espanhol), 'br' (portugues)
  // Alterado via !menu us/es/br por donos e admins do bot
  language: text('language').notNull().default('us'),

  // JID do dono que executou !grupo on / !grupo off
  updatedBy: text('updated_by').notNull(),

  // Timestamps em Unix (segundos) — compatível com SQLite
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
})

// Tipo TypeScript inferido automaticamente a partir do schema
// Útil para tipar os retornos das queries no resto do código
export type Group = typeof groups.$inferSelect
export type NewGroup = typeof groups.$inferInsert
