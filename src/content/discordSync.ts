import type { Logger } from 'pino'

import { normalizeDiscordTextForWhatsApp } from './discordText.js'
import type { Lang } from './index.js'
import type { DynamicContentKey } from './keys.js'
import {
  findContentSourceByDiscordMessage,
  getContentSource,
  listEnabledContentSources,
  markContentSourceSynced,
  upsertContentItem,
} from './store.js'
import type {
  DiscordClient,
  DiscordTextMessage,
} from '../core/discord/discordClient.js'
import type { ContentSource } from '../db/schema.js'

export class DiscordContentSync {
  private readonly client: DiscordClient
  private readonly logger: Logger

  constructor(client: DiscordClient, logger: Logger) {
    this.client = client
    this.logger = logger.child({ module: 'content-sync' })
  }

  attach(): void {
    this.client.onMessageUpdate((message) => this.handleMessageUpdate(message))
  }

  async syncAll(): Promise<number> {
    let synced = 0

    for (const source of listEnabledContentSources()) {
      if (await this.syncSourceRecord(source)) synced++
    }

    return synced
  }

  async syncSource(key: DynamicContentKey, language: Lang): Promise<boolean> {
    const source = getContentSource(key, language)
    if (!source?.enabled) return false
    return await this.syncSourceRecord(source)
  }

  async handleMessageUpdate(message: DiscordTextMessage): Promise<void> {
    const source = findContentSourceByDiscordMessage(
      message.guildId,
      message.channelId,
      message.messageId
    )
    if (!source) return

    this.saveSnapshot(source, message)
    this.logger.info(
      {
        key: source.key,
        language: source.language,
        messageId: message.messageId,
      },
      'Conteudo dinamico atualizado por edicao no Discord'
    )
  }

  private async syncSourceRecord(source: ContentSource): Promise<boolean> {
    const message = await this.client.fetchTextMessage(
      source.channelId,
      source.messageId
    )
    if (!message) return false

    this.saveSnapshot(source, message)
    return true
  }

  private saveSnapshot(
    source: ContentSource,
    message: DiscordTextMessage
  ): void {
    upsertContentItem({
      key: source.key as DynamicContentKey,
      language: source.language as Lang,
      text: normalizeDiscordTextForWhatsApp(
        message.cleanContent || message.content
      ),
      discordText: message.content,
      sourceGuildId: source.guildId,
      sourceChannelId: source.channelId,
      sourceMessageId: source.messageId,
      updatedBy: source.updatedBy,
    })
    markContentSourceSynced(source)
  }
}
