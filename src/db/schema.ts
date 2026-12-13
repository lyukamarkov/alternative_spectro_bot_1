/**
 * Schema do banco de dados — src/db/schema.ts
 *
 * Define as tabelas do SQLite usando Drizzle ORM.
 * Cada tabela aqui vira uma migration SQL gerada pelo drizzle-kit.
 *
 * Regra: nunca altere uma coluna existente diretamente — sempre adicione
 * uma nova migration. Isso preserva o histórico de versões do banco.
 */

import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'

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
  welcomeEnabled: integer('welcome_enabled', { mode: 'boolean' })
    .notNull()
    .default(false),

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
    language: text('language', { enum: ['us', 'es', 'br'] })
      .notNull()
      .default('us'),

    // true = envia mensagem de boas-vindas/adeus quando o canal suporta evento
    welcomeEnabled: integer('welcome_enabled', { mode: 'boolean' })
      .notNull()
      .default(false),

    // ID do usuario que atualizou a configuracao
    updatedBy: text('updated_by').notNull(),

    // Timestamps em Unix (segundos) -- compativel com SQLite
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    uniqueIndex('channels_platform_external_id_unique').on(
      table.platform,
      table.externalId
    ),
  ]
)

export type Channel = typeof channels.$inferSelect
export type NewChannel = typeof channels.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: content_sources
//
// Mapeia uma chave de conteudo do bot para uma mensagem oficial no Discord.
// Ex: key=labelrules, language=br, channel_id=#label-rules, message_id=...
// ---------------------------------------------------------------------------

export const contentSources = sqliteTable(
  'content_sources',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),

    key: text('key').notNull(),
    language: text('language', { enum: ['us', 'es', 'br'] }).notNull(),

    platform: text('platform', { enum: ['discord'] })
      .notNull()
      .default('discord'),
    guildId: text('guild_id').notNull(),
    channelId: text('channel_id').notNull(),
    messageId: text('message_id').notNull(),

    enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
    updatedBy: text('updated_by').notNull(),

    lastSyncedAt: integer('last_synced_at', { mode: 'timestamp' }),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    uniqueIndex('content_sources_key_language_unique').on(
      table.key,
      table.language
    ),
    uniqueIndex('content_sources_discord_message_unique').on(
      table.guildId,
      table.channelId,
      table.messageId
    ),
  ]
)

export type ContentSource = typeof contentSources.$inferSelect
export type NewContentSource = typeof contentSources.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: content_items
//
// Snapshot do conteudo dinamico consumido pelos comandos.
// text = versao limpa/canonica para WhatsApp.
// discord_text = versao original do Discord, quando a fonte for Discord.
// ---------------------------------------------------------------------------

export const contentItems = sqliteTable(
  'content_items',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),

    key: text('key').notNull(),
    language: text('language', { enum: ['us', 'es', 'br'] }).notNull(),

    text: text('text').notNull(),
    discordText: text('discord_text'),

    sourcePlatform: text('source_platform', { enum: ['discord', 'manual'] })
      .notNull()
      .default('manual'),
    sourceGuildId: text('source_guild_id'),
    sourceChannelId: text('source_channel_id'),
    sourceMessageId: text('source_message_id'),

    updatedBy: text('updated_by').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    uniqueIndex('content_items_key_language_unique').on(
      table.key,
      table.language
    ),
  ]
)

export type ContentItem = typeof contentItems.$inferSelect
export type NewContentItem = typeof contentItems.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: mention_aliases
//
// Mapeia nomes humanos usados nos textos para IDs reais do Discord.
// Ex: kind=role, alias=Founder, target_id=<discord_role_id>.
// ---------------------------------------------------------------------------

export const mentionAliases = sqliteTable(
  'mention_aliases',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),

    kind: text('kind', { enum: ['user', 'role', 'channel'] }).notNull(),
    alias: text('alias').notNull(),
    normalizedAlias: text('normalized_alias').notNull(),
    targetId: text('target_id').notNull(),

    updatedBy: text('updated_by').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    uniqueIndex('mention_aliases_kind_normalized_unique').on(
      table.kind,
      table.normalizedAlias
    ),
  ]
)

export type MentionAlias = typeof mentionAliases.$inferSelect
export type NewMentionAlias = typeof mentionAliases.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: releases
//
// Calendário de lançamentos da label. Gerenciado pelos admins via comandos.
// date no formato ISO: "YYYY-MM-DD"
// ---------------------------------------------------------------------------

export const releases = sqliteTable('releases', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(), // ex: "2026-06-01"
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
  cycleSent: integer('cycle_sent', { mode: 'boolean' })
    .notNull()
    .default(false),

  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
})

export type PromoItem = typeof promoItems.$inferSelect
export type NewPromoItem = typeof promoItems.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: settings
//
// Configuracoes globais do bot em formato chave-valor.
// Usada para flags que podem ser alternadas em runtime por donos, como
// a ativacao da integracao de IA.
// ---------------------------------------------------------------------------

export const settings = sqliteTable(
  'settings',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    key: text('key').notNull(),
    value: text('value').notNull(),
    updatedBy: text('updated_by').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [uniqueIndex('settings_key_unique').on(table.key)]
)

export type Setting = typeof settings.$inferSelect
export type NewSetting = typeof settings.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: ghost_settings
//
// Configuracoes de limpeza automatica de membros inativos (Ghosts) por grupo WhatsApp.
// days aceita: 1 (1 dia), 7 (7 dias) ou 30 (1 mes / 30 dias).
// ---------------------------------------------------------------------------

export const ghostSettings = sqliteTable(
  'ghost_settings',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),

    // JID do grupo WhatsApp
    groupJid: text('group_jid').notNull(),

    // true = limpeza automatica ativa | false = desativada
    enabled: integer('enabled', { mode: 'boolean' }).notNull().default(false),

    // Tempo limite de inatividade em dias: 1, 7 ou 30
    days: integer('days').notNull().default(7),

    // Momento em que a regra foi ativada (usado para o periodo de carencia)
    activatedAt: integer('activated_at', { mode: 'timestamp' }),

    // Data/hora da ultima execucao automatica de limpeza
    lastRunAt: integer('last_run_at', { mode: 'timestamp' }),

    // JID de quem fez a ultima alteracao
    updatedBy: text('updated_by').notNull(),

    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [uniqueIndex('ghost_settings_group_jid_unique').on(table.groupJid)]
)

export type GhostSetting = typeof ghostSettings.$inferSelect
export type NewGhostSetting = typeof ghostSettings.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: member_activity
//
// Rastreia a data e hora da ultima mensagem de cada participante em grupos WhatsApp.
// ---------------------------------------------------------------------------

export const memberActivity = sqliteTable(
  'member_activity',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),

    // JID do grupo WhatsApp
    groupJid: text('group_jid').notNull(),

    // JID do participante (@s.whatsapp.net ou @lid)
    participantJid: text('participant_jid').notNull(),

    // Telefone resolvido do participante, quando disponivel
    phone: text('phone'),

    // Data do primeiro registro ou entrada do participante
    firstSeenAt: integer('first_seen_at', { mode: 'timestamp' }).notNull(),

    // Data da ultima mensagem enviada no grupo
    lastMessageAt: integer('last_message_at', { mode: 'timestamp' }),

    // Quantidade total de mensagens enviadas desde o primeiro registro
    messagesCount: integer('messages_count').notNull().default(0),

    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    uniqueIndex('member_activity_group_participant_unique').on(
      table.groupJid,
      table.participantJid
    ),
  ]
)

export type MemberActivity = typeof memberActivity.$inferSelect
export type NewMemberActivity = typeof memberActivity.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: profanity_settings
//
// Configuracoes de moderacao anti-palavrao por grupo WhatsApp ou canal Discord.
// ---------------------------------------------------------------------------

export const profanitySettings = sqliteTable(
  'profanity_settings',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    platform: text('platform', { enum: ['whatsapp', 'discord'] }).notNull(),
    conversationId: text('conversation_id').notNull(),
    enabled: integer('enabled', { mode: 'boolean' }).notNull().default(false),
    action: text('action', { enum: ['delete_and_warn', 'delete_only'] })
      .notNull()
      .default('delete_and_warn'),
    maxStrikes: integer('max_strikes').notNull().default(3),
    punishment: text('punishment', { enum: ['kick', 'timeout', 'warn_only'] })
      .notNull()
      .default('kick'),
    updatedBy: text('updated_by').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    uniqueIndex('profanity_settings_platform_conversation_unique').on(
      table.platform,
      table.conversationId
    ),
  ]
)

export type ProfanitySetting = typeof profanitySettings.$inferSelect
export type NewProfanitySetting = typeof profanitySettings.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: profanity_words
//
// Palavras e expressoes proibidas dinamicas gerenciadas por admins.
// ---------------------------------------------------------------------------

export const profanityWords = sqliteTable(
  'profanity_words',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    word: text('word').notNull(),
    language: text('language', { enum: ['all', 'br', 'es', 'us'] })
      .notNull()
      .default('all'),
    severity: integer('severity').notNull().default(1),
    createdBy: text('created_by').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [uniqueIndex('profanity_words_word_unique').on(table.word)]
)

export type ProfanityWord = typeof profanityWords.$inferSelect
export type NewProfanityWord = typeof profanityWords.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: profanity_strikes
//
// Rastreamento de advertencias/strikes por membro em uma conversa.
// Expira/reseta automaticamente apos 24 horas sem novas infracoes.
// ---------------------------------------------------------------------------

export const profanityStrikes = sqliteTable(
  'profanity_strikes',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    platform: text('platform', { enum: ['whatsapp', 'discord'] }).notNull(),
    conversationId: text('conversation_id').notNull(),
    userId: text('user_id').notNull(),
    strikesCount: integer('strikes_count').notNull().default(1),
    lastStrikeAt: integer('last_strike_at', { mode: 'timestamp' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    uniqueIndex('profanity_strikes_user_unique').on(
      table.platform,
      table.conversationId,
      table.userId
    ),
  ]
)

export type ProfanityStrike = typeof profanityStrikes.$inferSelect
export type NewProfanityStrike = typeof profanityStrikes.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: ai_chat_sessions
//
// Armazena o ponteiro da conversa isolada por chat da Spectro AI no Gemini Web.
// Cada conversa (grupo WhatsApp, PV/DM ou canal Discord) possui uma sessao
// propria por conta Gemini, sem compartilhar memoria entre chats diferentes.
// ---------------------------------------------------------------------------

export const aiChatSessions = sqliteTable(
  'ai_chat_sessions',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    platform: text('platform', { enum: ['whatsapp', 'discord'] }).notNull(),
    conversationId: text('conversation_id').notNull(),
    chatType: text('chat_type', { enum: ['group', 'dm', 'channel'] })
      .notNull()
      .default('group'),
    accountName: text('account_name').notNull(),
    externalCid: text('external_cid'),
    externalRid: text('external_rid'),
    externalRcid: text('external_rcid'),
    messagesCount: integer('messages_count').notNull().default(0),
    blocked: integer('blocked', { mode: 'boolean' }).notNull().default(false),
    lastMessageAt: integer('last_message_at', { mode: 'timestamp' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    uniqueIndex('ai_chat_sessions_platform_conv_account_unique').on(
      table.platform,
      table.conversationId,
      table.accountName
    ),
  ]
)

export type AiChatSession = typeof aiChatSessions.$inferSelect
export type NewAiChatSession = typeof aiChatSessions.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: outreach_numbers
//
// Registra todos os numeros sorteados e validados pelo modulo de divulgacao,
// garantindo persistencia de unicidade por telefone e por JID para nunca repetir.
// ---------------------------------------------------------------------------

export const outreachNumbers = sqliteTable(
  'outreach_numbers',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    phone: text('phone').notNull(),
    ddd: text('ddd').notNull(),
    jid: text('jid'),
    status: text('status', {
      enum: ['valid_sent', 'invalid', 'send_failed'],
    }).notNull(),
    campaignId: integer('campaign_id'),
    checkedAt: integer('checked_at', { mode: 'timestamp' }).notNull(),
    sentAt: integer('sent_at', { mode: 'timestamp' }),
  },
  (table) => [
    uniqueIndex('outreach_numbers_phone_unique').on(table.phone),
    uniqueIndex('outreach_numbers_jid_unique').on(table.jid),
    index('outreach_numbers_ddd_idx').on(table.ddd),
    index('outreach_numbers_status_idx').on(table.status),
  ]
)

export type OutreachNumber = typeof outreachNumbers.$inferSelect
export type NewOutreachNumber = typeof outreachNumbers.$inferInsert

// ---------------------------------------------------------------------------
// Tabela: outreach_campaigns
//
// Historico e auditoria das campanhas de divulgacao por DDD.
// ---------------------------------------------------------------------------

export const outreachCampaigns = sqliteTable('outreach_campaigns', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ddd: text('ddd').notNull(),
  mode: text('mode', { enum: ['validos', 'tentativas'] }).notNull(),
  targetCount: integer('target_count').notNull(),
  maxAttempts: integer('max_attempts').notNull(),
  messagePreview: text('message_preview').notNull(),
  attemptsCount: integer('attempts_count').notNull().default(0),
  validCount: integer('valid_count').notNull().default(0),
  invalidCount: integer('invalid_count').notNull().default(0),
  sentCount: integer('sent_count').notNull().default(0),
  failedCount: integer('failed_count').notNull().default(0),
  status: text('status', {
    enum: ['running', 'completed', 'stopped', 'failed', 'interrupted'],
  }).notNull(),
  stopReason: text('stop_reason', {
    enum: [
      'target_reached',
      'max_attempts',
      'owner_stopped',
      'consecutive_errors',
      'interrupted_on_restart',
    ],
  }),
  requestedBy: text('requested_by').notNull(),
  startedAt: integer('started_at', { mode: 'timestamp' }).notNull(),
  finishedAt: integer('finished_at', { mode: 'timestamp' }),
})

export type OutreachCampaign = typeof outreachCampaigns.$inferSelect
export type NewOutreachCampaign = typeof outreachCampaigns.$inferInsert

