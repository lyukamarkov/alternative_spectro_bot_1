/**
 * Spectro Bot — Entry point.
 *
 * Sequencia de inicializacao:
 *   1. Validar variaveis de ambiente (.env via Zod)
 *   2. Inicializar banco de dados (SQLite + migrations automaticas)
 *   3. Criar o cliente WhatsApp (BaileysClient)
 *   4. Criar o roteador de comandos e registrar handlers
 *   5. Conectar ao WhatsApp
 *   6. Shutdown gracioso em SIGINT / SIGTERM
 */

// env.ts DEVE ser o primeiro import — carrega o .env e valida tudo
import { env } from './config/env.js'

import { logger } from './core/logger.js'
import { BaileysClient } from './core/baileys/baileysClient.js'
import { Router } from './core/router.js'
import { handleGrupo } from './modules/groups/commands/grupo.js'
import { handlePing } from './modules/core/commands/ping.js'

// Importar o db inicializa o banco e roda migrations automaticamente
import './db/index.js'

const VERSION = '0.1.0'

async function main(): Promise<void> {
  logger.info(`Spectro Bot v${VERSION} iniciando...`)

  // -------------------------------------------------------------------------
  // Cliente WhatsApp
  // -------------------------------------------------------------------------

  const client = new BaileysClient({
    logger,
    pairingMethod: env.PAIRING_METHOD,
    botPhone: env.BOT_PHONE,
  })

  // -------------------------------------------------------------------------
  // Roteador de comandos
  //
  // Cada comando sera registrado aqui. Por enquanto, os modulos serao
  // adicionados nas proximas fases. O router fica pronto para receber.
  // -------------------------------------------------------------------------

  const router = new Router(logger)

  // Comandos de grupo
  router.register('grupo', handleGrupo)

  // Comandos do core
  router.register('ping', handlePing)

  // -------------------------------------------------------------------------
  // Handler de mensagens — passa tudo pelo router
  // -------------------------------------------------------------------------

  client.onMessage((msg) => router.handle(msg, client))

  // -------------------------------------------------------------------------
  // Shutdown gracioso
  // -------------------------------------------------------------------------

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Sinal ${signal} recebido — encerrando...`)
    await client.disconnect()
    logger.info('Bot encerrado. Ate logo!')
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))

  // -------------------------------------------------------------------------
  // Conectar
  // -------------------------------------------------------------------------

  logger.info('Iniciando conexao com o WhatsApp...')

  try {
    await client.connect()
    logger.info('Bot online e pronto para receber comandos.')
    logger.info('Pressione Ctrl+C para encerrar.')
  } catch (err) {
    logger.error({ err }, 'Falha ao conectar. Verifique os logs acima.')
    process.exit(1)
  }
}

main().catch((err: unknown) => {
  logger.error({ err }, 'Erro fatal nao tratado')
  process.exit(1)
})
