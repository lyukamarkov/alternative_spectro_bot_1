import type { Logger } from 'pino'

import type { Lang } from '../content/index.js'
import { listEnabledChannels } from './channelSettings.js'
import type { ChatPlatform } from './commands.js'

export interface BroadcastClient {
  platform: ChatPlatform
  sendText(conversationId: string, text: string, automated?: boolean): void
}

export class Broadcaster {
  private readonly logger: Logger
  private readonly clients = new Map<ChatPlatform, BroadcastClient>()

  constructor(clients: BroadcastClient[], logger: Logger) {
    this.logger = logger.child({ module: 'broadcaster' })
    for (const client of clients) {
      this.clients.set(client.platform, client)
    }
  }

  sendToEnabledChannels(
    messageFactory: (lang: Lang) => string | undefined,
    automated = false
  ): number {
    const activeChannels = listEnabledChannels()
    let sent = 0

    for (const channel of activeChannels) {
      const client = this.clients.get(channel.platform)
      if (!client) {
        this.logger.warn(
          { platform: channel.platform, externalId: channel.externalId },
          'Canal ativo sem cliente conectado'
        )
        continue
      }

      const msg = messageFactory(channel.language as Lang)
      if (!msg) continue

      client.sendText(channel.externalId, msg, automated)
      sent++
    }

    return sent
  }
}
