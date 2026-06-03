/**
 * Logger central do Spectro Bot.
 *
 * Usa pino (logger estruturado e performático). Em modo desenvolvimento,
 * formata a saída de forma legível com `pino-pretty`. Em produção,
 * imprime JSON puro (ideal para coletores de log no VPS).
 *
 * Nunca use console.log no resto do código — sempre o logger.
 * Razões: nível configurável, formato consistente, redação de segredos,
 * compatibilidade com observabilidade futura.
 */

import pino from 'pino'

import { env } from '../config/env.js'

const isDev = env.NODE_ENV !== 'production'
const logLevel = env.LOG_LEVEL

export const logger = pino({
  level: logLevel,
  ...(isDev && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:HH:MM:ss.l',
        ignore: 'pid,hostname',
        messageFormat: '{msg}',
      },
    },
  }),
})
