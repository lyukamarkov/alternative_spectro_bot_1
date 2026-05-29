/**
 * Spectro Bot — Entry point.
 *
 * Sequência de inicialização:
 *   1. Carregar e validar variáveis de ambiente (.env via Zod)
 *   2. Criar o cliente WhatsApp (BaileysClient)
 *   3. Registrar handler de mensagens (por enquanto só loga — Fase 2 trará comandos)
 *   4. Conectar ao WhatsApp (QR ou código de pareamento)
 *   5. Aguardar mensagens indefinidamente
 *   6. Shutdown gracioso em SIGINT / SIGTERM
 */

// env.ts DEVE ser importado antes de qualquer outro módulo próprio,
// pois ele carrega o .env e valida tudo antes de prosseguir.
import { env } from './config/env.js'

import { logger } from './core/logger.js'
import { BaileysClient } from './core/baileys/baileysClient.js'
import type { IncomingMessage } from './core/waClient.js'

const VERSION = '0.1.0'

async function main(): Promise<void> {
  logger.info(`Spectro Bot v${VERSION} iniciando...`)
  logger.debug({ env: { ...env, BOT_OWNERS: '[REDACTED]' } }, 'Configuração carregada')

  // -------------------------------------------------------------------------
  // Instanciar o cliente WhatsApp
  // -------------------------------------------------------------------------

  const client = new BaileysClient({
    logger,
    pairingMethod: env.PAIRING_METHOD,
    botPhone: env.BOT_PHONE,
  })

  // -------------------------------------------------------------------------
  // Handler de mensagens (Fase 1: apenas loga. Fase 2: roteador de comandos)
  // -------------------------------------------------------------------------

  client.onMessage(async (msg: IncomingMessage) => {
    if (!msg.key) return // mensagem malformada — ignorar

    const jid = msg.key.remoteJid ?? 'desconhecido'
    const from = msg.key.participant ?? msg.key.remoteJid ?? 'desconhecido'

    // Extrai o texto da mensagem (suporta texto simples e texto extendido)
    const text =
      msg.message?.conversation ??
      msg.message?.extendedTextMessage?.text ??
      '[mídia ou tipo não-texto]'

    // Em produção, JIDs aparecem mascarados nos logs (segurança LGPD).
    // Por enquanto em dev, logamos completo para debug.
    logger.info({ jid, from, text }, '📨 Mensagem recebida')
  })

  // -------------------------------------------------------------------------
  // Shutdown gracioso
  // -------------------------------------------------------------------------

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Sinal ${signal} recebido — encerrando...`)
    await client.disconnect()
    logger.info('Bot encerrado com sucesso. Até logo!')
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))

  // -------------------------------------------------------------------------
  // Conectar
  // -------------------------------------------------------------------------

  logger.info('Iniciando conexão com o WhatsApp...')

  try {
    await client.connect()
    logger.info('✅ Bot online e pronto para receber mensagens.')
    logger.info('   Pressione Ctrl+C para encerrar.')
  } catch (err) {
    logger.error({ err }, '❌ Falha ao conectar. Verifique os logs acima.')
    process.exit(1)
  }
}

main().catch((err: unknown) => {
  logger.error({ err }, 'Erro fatal não tratado')
  process.exit(1)
})
