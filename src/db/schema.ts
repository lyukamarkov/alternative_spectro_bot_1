/**
 * Schema do banco de dados — src/db/schema.ts
 *
 * Define as tabelas do SQLite usando Drizzle ORM.
 * Cada tabela aqui vira uma migration SQL gerada pelo drizzle-kit.
 *
 * Regra: nunca altere uma coluna existente diretamente — sempre adicione
 * uma nova migration. Isso preserva o histórico de versões do banco.
 */

import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

// ---------------------------------------------------------------------------
// Tabela: groups
//
// Registra quais grupos o bot está autorizado a operar.
// Por padrão, todos os grupos ficam bloqueados (enabled = false).
// Um dono precisa enviar <prefix>group on no grupo para ativá-lo.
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

  // true = envia mensagem de boas-vindas/adeus ao entrar/sair do grupo
  // Ativado/desativado via !welcome on/off por admins do bot
  welcomeEnabled: integer('welcome_enabled', { mode: 'boolean' }).notNull().default(false),

  // JID do dono que executou <prefix>group on/off
  updatedBy: text('updated_by').notNull(),

  // Timestamps em Unix (segundos) — compatível com SQLite
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
})

// Tipo TypeScript inferido automaticamente a partir do schema
// Útil para tipar os retornos das queries no resto do código
export type Group = typeof groups.$inferSelect
export type NewGroup = typeof groups.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: channels
//
// Configuracao neutra de conversas/canais onde o bot esta autorizado a operar.
// WhatsApp usa externalId = JID do grupo. Discord usa externalId = channelId.
// ---------------------------------------------------------------------------

export const channels = sqliteTable(
  'channels',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),

    // Canal de origem: whatsapp ou discord
    platform: text('platform', { enum: ['whatsapp', 'discord'] }).notNull(),

    // ID externo da conversa/canal nessa plataforma
    externalId: text('external_id').notNull(),

    // Apenas Discord: guild/server ID. WhatsApp permanece null.
    guildId: text('guild_id'),

    // Nome humano do grupo/canal, quando disponivel
    name: text('name'),

    // true = bot opera normalmente | false = bot ignora comandos comuns
    enabled: integer('enabled', { mode: 'boolean' }).notNull().default(false),

    // Idioma padrao do canal: 'us' (ingles), 'es' (espanhol), 'br' (portugues)
    language: text('language', { enum: ['us', 'es', 'br'] }).notNull().default('us'),

    // true = envia mensagem de boas-vindas/adeus quando o canal suporta evento
    welcomeEnabled: integer('welcome_enabled', { mode: 'boolean' }).notNull().default(false),

    // ID do usuario que atualizou a configuracao
    updatedBy: text('updated_by').notNull(),

    // Timestamps em Unix (segundos) -- compativel com SQLite
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    uniqueIndex('channels_platform_external_id_unique').on(table.platform, table.externalId),
  ]
)

export type Channel = typeof channels.$inferSelect
export type NewChannel = typeof channels.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: releases
//
// Calendário de lançamentos da label. Gerenciado pelos admins via comandos.
// date no formato ISO: "YYYY-MM-DD"
// ---------------------------------------------------------------------------

export const releases = sqliteTable('releases', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),           // ex: "2026-06-01"
  title: text('title').notNull(),
  artist: text('artist').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
})

export type Release = typeof releases.$inferSelect
export type NewRelease = typeof releases.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: artists
//
// Ranking de artistas da label por número de lançamentos.
// Gerenciado pelos admins via !addartist / !delartist.
// ---------------------------------------------------------------------------

export const artists = sqliteTable('artists', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  releasesCount: integer('releases_count').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
})

export type Artist = typeof artists.$inferSelect
export type NewArtist = typeof artists.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: promo_items
//
// Items de divulgacao automatica diaria (links oficiais).
// O conteudo da mensagem fica em content/index.ts (trilíngue).
// Rotacao: cycle_sent controla o "baralho" — nunca repete ate todos serem enviados.
// ---------------------------------------------------------------------------

export const promoItems = sqliteTable('promo_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),

  // Chave que mapeia para o template em content/index.ts
  label: text('label').notNull().unique(),

  // true = participa da rotacao | false = desativado temporariamente
  active: integer('active', { mode: 'boolean' }).notNull().default(true),

  // true = ja foi enviado no ciclo atual
  // Quando todos os items ativos forem true, o ciclo reseta
  cycleSent: integer('cycle_sent', { mode: 'boolean' }).notNull().default(false),

  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
})

export type PromoItem = typeof promoItems.$inferSelect
export type NewPromoItem = typeof promoItems.$inferInsert
