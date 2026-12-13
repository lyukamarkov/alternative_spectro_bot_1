import type { Logger } from 'pino'

import type { Lang } from '../content/index.js'
import { listEnabledChannels } from './channelSettings.js'
import type { ChatPlatform } from './commands.js'
import { isPlatformEnabled } from './platformSettings.js'

export interface BroadcastClient {
  platform: ChatPlatform
  sendText(
    conversationId: string,
    text: string,
    automated?: boolean
  ): Promise<boolean>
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

  async sendToEnabledChannels(
    messageFactory: (lang: Lang) => string | undefined,
    automated = false,
    platform?: ChatPlatform
  ): Promise<number> {
    const activeChannels = listEnabledChannels().filter(
      (channel) =>
        (!platform || channel.platform === platform) &&
        (!automated || isPlatformEnabled(channel.platform))
    )
    const deliveries = activeChannels.map(async (channel) => {
      const client = this.clients.get(channel.platform)
      if (!client) {
        this.logger.warn(
          { platform: channel.platform, externalId: channel.externalId },
          'Canal ativo sem cliente conectado'
        )
        return 0
      }

      const msg = messageFactory(channel.language as Lang)
      if (!msg) return 0

      try {
        const delivered = await client.sendText(
          channel.externalId,
          msg,
          automated
        )
        return delivered ? 1 : 0
      } catch (err) {
        this.logger.error(
          { err, platform: channel.platform, externalId: channel.externalId },
          'Falha ao enviar broadcast'
        )
        return 0
      }
    })

    const results = await Promise.all(deliveries)
    return results.reduce<number>((sent, delivered) => sent + delivered, 0)
  }
}
