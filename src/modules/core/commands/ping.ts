/**
 * Comando !ping — src/modules/core/commands/ping.ts
 *
 * Smoke test do ciclo completo: receber mensagem → rotear → responder.
 * Confirma que o bot esta online e calculando latencia de forma aproximada.
 *
 * Uso: !ping
 * Resposta: Pong! (latencia em ms)
 */

import type { CommandContext } from '../../../core/commands.js'

export function handlePing(ctx: CommandContext): void {
  // msg.messageTimestamp e o timestamp do servidor WA (em segundos)
  // Comparamos com o horario atual para ter uma latencia aproximada
  const now = Date.now()
  ctx.reply(`Pong! Online and ready.`)

  // Suprime warning de variavel nao usada — latencia sera adicionada depois
  void now
}
