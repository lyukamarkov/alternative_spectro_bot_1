/**
 * Spectro Bot — Entry point.
 *
 * Este é o "ponto de partida" do bot: o arquivo que o Node executa
 * primeiro. Por enquanto, contém apenas um smoke test do bootstrap —
 * confirma que TypeScript + tsx + pino estão funcionando juntos.
 *
 * Nas próximas fases, este arquivo vai:
 *   1. Validar o `.env` (zod)
 *   2. Inicializar o banco (Drizzle + SQLite)
 *   3. Conectar no WhatsApp (Baileys)
 *   4. Registrar middlewares e comandos
 *   5. Iniciar o scheduler de jobs
 *   6. Lidar com shutdown gracioso
 */

import { logger } from './core/logger.js'

const VERSION = '0.1.0'
const PHASE = 'Fase 0 — Bootstrap'

logger.info(`Spectro Bot v${VERSION} — ${PHASE}`)
logger.info('Toolchain funcionando: TypeScript + tsx + pino OK')
logger.info('Próximo passo: Fase 1 — conexão com WhatsApp via Baileys')
