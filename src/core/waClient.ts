/**
 * Interface abstrata do cliente WhatsApp — src/core/waClient.ts
 *
 * Define o "contrato" que qualquer implementação de cliente WhatsApp
 * deve seguir. Hoje temos o BaileysClient (conexão real). No futuro,
 * pode existir um MockClient para testes unitários.
 *
 * Por que ter uma interface em vez de usar o Baileys diretamente?
 * Desacoplamento: o resto do bot (handlers de comandos, jobs, etc.)
 * não sabe — nem precisa saber — que estamos usando Baileys. Se a
 * biblioteca mudar ou precisarmos de um mock, só trocamos a implementação
 * aqui, sem tocar em nada mais.
 */

import type { proto } from 'baileys'

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

/**
 * Representa uma mensagem recebida do WhatsApp.
 * É o tipo nativo do Baileys, re-exportado aqui para evitar que o
 * resto do código importe baileys diretamente.
 */
export type IncomingMessage = proto.IWebMessageInfo

/**
 * Função que processa uma mensagem recebida.
 * Pode ser async (o BaileysClient vai aguardar a resolução).
 */
export type MessageHandler = (
  msg: IncomingMessage
) => void | Promise<void>

// ---------------------------------------------------------------------------
// Interface
// ---------------------------------------------------------------------------

export interface WaClient {
  /**
   * Conecta ao WhatsApp.
   * - Na primeira execução: exibe QR code ou código de pareamento.
   * - Nas execuções seguintes: reutiliza a sessão salva em auth/.
   * Resolve quando a conexão estiver aberta e pronta.
   */
  connect(): Promise<void>

  /**
   * Encerra a conexão de forma limpa.
   * Deve ser chamado no shutdown do processo (SIGINT, SIGTERM).
   */
  disconnect(): Promise<void>

  /**
   * Registra um handler que será chamado para cada mensagem recebida.
   * Pode ser chamado várias vezes para registrar múltiplos handlers.
   */
  onMessage(handler: MessageHandler): void
}
