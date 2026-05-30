/**
 * Implementação Baileys do cliente WhatsApp — src/core/baileys/baileysClient.ts
 *
 * Esta é a camada que fala com o WhatsApp de verdade. Ela gerencia:
 *   - Pareamento inicial (QR code ou código numérico de 8 dígitos)
 *   - Salvamento da sessão em auth/ (você não precisa parear toda vez)
 *   - Reconexão automática com backoff exponencial (3s, 6s, 12s, ...)
 *   - Distribuição de mensagens recebidas para os handlers registrados
 *
 * O resto do bot nunca importa esta classe diretamente — sempre usa a
 * interface WaClient. Isso nos permite trocar a implementação no futuro
 * sem tocar em nenhum outro arquivo.
 */

import { mkdir } from 'node:fs/promises'
import path from 'node:path'

import makeWASocket, {
  Browsers,
  DEFAULT_CONNECTION_CONFIG,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  useMultiFileAuthState,
  type WASocket,
} from 'baileys'
import type { Logger } from 'pino'

import { OutboundQueue } from '../outbound.js'
import { jidToPhone } from '../permissions.js'
import type { IncomingMessage, MessageHandler, WaClient } from '../waClient.js'

// ---------------------------------------------------------------------------
// Tipos internos
// ---------------------------------------------------------------------------

interface BaileysClientOptions {
  /** Logger pino já configurado pelo index.ts */
  logger: Logger
  /** 'qr' exibe QR no terminal; 'code' exibe código numérico de 8 dígitos */
  pairingMethod: 'qr' | 'code'
  /**
   * Número do chip do bot — obrigatório quando pairingMethod='code'.
   * Formato DDI+DDD+número, sem espaços, sem + (ex: 5511999999999).
   */
  botPhone?: string
  /**
   * Pasta onde a sessão Baileys é salva.
   * Padrão: <raiz do projeto>/auth
   */
  authDir?: string
}

// ---------------------------------------------------------------------------
// Constantes
// ---------------------------------------------------------------------------

const MAX_RECONNECT_ATTEMPTS = 5
const BASE_RECONNECT_DELAY_MS = 3_000

// ---------------------------------------------------------------------------
// Classe
// ---------------------------------------------------------------------------

export class BaileysClient implements WaClient {
  private readonly logger: Logger
  private readonly pairingMethod: 'qr' | 'code'
  private readonly botPhone?: string
  private readonly authDir: string

  private sock: WASocket | null = null

  /**
   * Lista de handlers registrados via onMessage().
   * Cada mensagem recebida é entregue a todos eles, em sequência.
   */
  private readonly handlers: MessageHandler[] = []
  private readonly outbound: OutboundQueue

  /** Controla se tentamos reconectar ao cair a conexão */
  private shouldReconnect = true
  private reconnectAttempts = 0

  /** Evita pedir o código de pareamento mais de uma vez por sessão */
  private pairingCodeSent = false

  /**
   * Mapa LID -> numero de telefone.
   * O Baileys 7 usa JIDs no formato @lid em mensagens de grupo.
   * Este mapa e populado quando os contatos chegam no sync inicial.
   */
  private readonly lidToPhone = new Map<string, string>()

  /** Callbacks da Promise retornada por connect() */
  private connectResolve: (() => void) | null = null
  private connectReject: ((err: Error) => void) | null = null
  /** Sinaliza que a primeira conexão ainda não foi estabelecida */
  private isFirstConnection = true

  constructor(options: BaileysClientOptions) {
    this.logger = options.logger.child({ module: 'wa-client' })
    this.pairingMethod = options.pairingMethod
    this.botPhone = options.botPhone
    this.authDir = options.authDir ?? path.join(process.cwd(), 'auth')
    this.outbound = new OutboundQueue(options.logger)
  }

  // -------------------------------------------------------------------------
  // Interface pública (WaClient)
  // -------------------------------------------------------------------------

  /**
   * Inicia a conexão com o WhatsApp.
   *
   * Na primeira execução: exibe o QR code ou o código numérico para parear.
   * Nas execuções seguintes: reutiliza a sessão salva em auth/.
   *
   * A Promise resolve quando a conexão estiver aberta e pronta para uso.
   */
  async connect(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.connectResolve = resolve
      this.connectReject = reject
      void this.initSocket()
    })
  }

  /**
   * Registra um handler de mensagens.
   * Pode ser chamado múltiplas vezes — todos os handlers são executados.
   */
  onMessage(handler: MessageHandler): void {
    this.handlers.push(handler)
  }

  /**
   * Envia uma mensagem de texto passando pela fila anti-ban.
   * Nunca chame sock.sendMessage() diretamente — use sempre este método.
   */
  sendText(jid: string, text: string, automated = false): void {
    if (!this.sock) {
      this.logger.warn({ jid }, 'sendText chamado sem conexão ativa — ignorado')
      return
    }
    this.outbound.sendText(this.sock, jid, text, automated)
  }

  /**
   * Resolve o numero de telefone (sincrono) a partir de qualquer formato de JID.
   *
   * - JID padrao (@s.whatsapp.net): extrai o numero direto da string.
   * - JID em LID (@lid): consulta o cache em memoria. Pode retornar '' se o
   *   LID ainda nao foi resolvido — nesse caso, use resolvePhoneAsync().
   */
  resolvePhone(jid: string): string {
    if (!jid) return ''
    if (jid.endsWith('@lid')) {
      // Tenta com a forma exata e tambem sem sufixo de dispositivo (:NN)
      return (
        this.lidToPhone.get(jid)
        ?? this.lidToPhone.get(jid.replace(/:\d+@lid$/, '@lid'))
        ?? ''
      )
    }
    return jidToPhone(jid)
  }

  /**
   * Resolve o telefone para um JID em LID, com fallbacks em camadas:
   *
   *   1. Cache em memoria (resolvePhone sincrono)
   *   2. API nativa do Baileys: signalRepository.lidMapping.getPNForLID()
   *      — autoridade definitiva, com cache LRU + storage persistente +
   *      consulta USync aos servidores do WhatsApp.
   *   3. Fallback via groupMetadata, usando os campos corretos
   *      (p.lid + p.phoneNumber, e meta.ownerPn).
   *
   * Sempre que resolver, popula o cache em memoria para a proxima vez.
   */
  async resolvePhoneAsync(groupJid: string, senderJid: string): Promise<string> {
    // (1) Cache rapido ou JID que ja eh @s.whatsapp.net
    const cached = this.resolvePhone(senderJid)
    if (cached) return cached
    if (!this.sock) return ''
    if (!senderJid.endsWith('@lid')) return ''

    // (2) API nativa do Baileys — caminho preferido
    try {
      const pnJid = await this.sock.signalRepository.lidMapping.getPNForLID(senderJid)
      if (pnJid) {
        const phone = jidToPhone(pnJid)
        if (phone) {
          this.cacheLid(senderJid, phone)
          return phone
        }
      }
    } catch (err) {
      this.logger.warn(
        { err, senderJid },
        'signalRepository.lidMapping.getPNForLID falhou — usando fallback groupMetadata'
      )
    }

    // (3) Fallback: iterar groupMetadata com os campos corretos
    try {
      const meta = await this.sock.groupMetadata(groupJid)

      // Atalho: o "dono do grupo" ja vem com ownerPn pronto
      if (meta.owner && meta.ownerPn) {
        const ownerPhone = jidToPhone(meta.ownerPn)
        if (ownerPhone) this.cacheLid(meta.owner, ownerPhone)
      }

      // Participantes: usar p.lid + p.phoneNumber (NAO p.id, que em
      // grupos LID-mode tambem eh o proprio LID)
      for (const p of meta.participants) {
        const lid = p.lid
        const phoneJid = p.phoneNumber
        if (lid && phoneJid) {
          const phone = jidToPhone(phoneJid)
          if (phone) this.cacheLid(lid, phone)
        }
      }

      return this.resolvePhone(senderJid)
    } catch (err) {
      this.logger.warn({ err, groupJid, senderJid }, 'groupMetadata fallback falhou')
      return ''
    }
  }

  /**
   * Cacheia uma entrada LID -> telefone tanto com sufixo de dispositivo
   * quanto sem, para garantir que o lookup acerte em qualquer formato.
   */
  private cacheLid(lid: string, phone: string): void {
    this.lidToPhone.set(lid, phone)
    const base = lid.replace(/:\d+@lid$/, '@lid')
    if (base !== lid) this.lidToPhone.set(base, phone)
  }

  /**
   * Encerra a conexão de forma limpa.
   * Deve ser chamado no shutdown do processo (SIGINT / SIGTERM).
   */
  async disconnect(): Promise<void> {
    this.shouldReconnect = false
    if (this.sock) {
      try {
        await this.sock.logout()
      } catch {
        // logout pode falhar se já estiver desconectado — ignoramos
      }
      this.sock = null
    }
    this.logger.info('Desconectado do WhatsApp')
  }

  // -------------------------------------------------------------------------
  // Inicialização do socket
  // -------------------------------------------------------------------------

  private async initSocket(): Promise<void> {
    try {
      // Garante que a pasta auth/ exista antes de tentar ler as credenciais
      await mkdir(this.authDir, { recursive: true })

      const { state, saveCreds } = await useMultiFileAuthState(this.authDir)

      // Busca a versão mais recente do protocolo WA para evitar desconexões
      // inesperadas por protocolo desatualizado. Usa versão local como fallback.
      let version = DEFAULT_CONNECTION_CONFIG.version
      try {
        const result = await fetchLatestBaileysVersion()
        version = result.version
        this.logger.debug(
          { version: version.join('.') },
          'Versão do protocolo WA obtida com sucesso'
        )
      } catch {
        this.logger.warn(
          'Não foi possível buscar a versão mais recente do WA. ' +
          'Usando versão embutida como fallback.'
        )
      }

      this.sock = makeWASocket({
        version,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        logger: this.logger.child({ module: 'baileys-internal' }) as any,
        auth: {
          creds: state.creds,
          // makeCacheableSignalKeyStore mantém as chaves de sinal em memória
          // para evitar leituras de disco a cada mensagem recebida
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          keys: makeCacheableSignalKeyStore(state.keys, this.logger as any),
        },
        // Anti-ban: apresenta o bot como cliente Ubuntu/Chrome legítimo
        browser: Browsers.ubuntu('Chrome'),
        // printQRInTerminal foi descontinuado — tratamos no connection.update
        printQRInTerminal: false,
        // Não precisamos de histórico de mensagens antigas no startup
        syncFullHistory: false,
      })

      // ev.process() processa todos os eventos em batch, de forma eficiente
      this.sock.ev.process(async (events) => {
        // Estado da conexão mudou (conectando / aberto / fechado)
        if (events['connection.update']) {
          await this.handleConnectionUpdate(events['connection.update'])
        }

        // Credenciais atualizadas — salvar imediatamente para não perder a sessão
        if (events['creds.update']) {
          await saveCreds()
        }

        // Contatos sincronizados — populamos o mapa LID->telefone.
        //
        // IMPORTANTE: em Baileys 7, contact.id em grupos LID-mode pode ser o
        // proprio LID. A fonte autoritativa do PN eh contact.phoneNumber.
        // So caimos para contact.id como ultimo recurso, e apenas se ele
        // estiver no formato @s.whatsapp.net.
        if (events['contacts.upsert']) {
          for (const contact of events['contacts.upsert']) {
            const lid = contact.lid
            const phoneJid =
              contact.phoneNumber
              ?? (contact.id?.endsWith('@s.whatsapp.net') ? contact.id : undefined)
            if (lid && phoneJid) {
              const phone = jidToPhone(phoneJid)
              if (phone) this.cacheLid(lid, phone)
            }
          }
        }

        // Novas mensagens recebidas
        if (events['messages.upsert']) {
          const { messages, type } = events['messages.upsert']
          if (type === 'notify') {
            for (const msg of messages) {
              await this.dispatchMessage(msg)
            }
          }
        }
      })
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err))
      this.logger.error({ err }, 'Erro fatal ao inicializar o socket Baileys')
      this.connectReject?.(error)
      this.connectResolve = null
      this.connectReject = null
    }
  }

  // -------------------------------------------------------------------------
  // Gerenciamento da conexão
  // -------------------------------------------------------------------------

  private async handleConnectionUpdate(
    update: Partial<{
      connection: 'open' | 'connecting' | 'close'
      lastDisconnect: { error: unknown; date: Date }
      qr?: string
      isNewLogin?: boolean
    }>
  ): Promise<void> {
    const { connection, lastDisconnect, qr } = update

    // ------------------------------------------------------------------
    // Pareamento (só acontece na primeira vez, quando auth/ está vazio)
    // ------------------------------------------------------------------
    if (qr !== undefined && !this.sock?.authState.creds.registered) {
      await this.handlePairing(qr)
    }

    // ------------------------------------------------------------------
    // Conexão estabelecida com sucesso
    // ------------------------------------------------------------------
    if (connection === 'open') {
      this.reconnectAttempts = 0
      this.logger.info('✅ Conectado ao WhatsApp com sucesso')

      if (this.isFirstConnection) {
        this.isFirstConnection = false
        this.connectResolve?.()
        this.connectResolve = null
        this.connectReject = null
      }
    }

    // ------------------------------------------------------------------
    // Conexão encerrada — decidir se reconecta ou para
    // ------------------------------------------------------------------
    if (connection === 'close') {
      const statusCode = (
        lastDisconnect?.error as { output?: { statusCode?: number } } | undefined
      )?.output?.statusCode

      const isLoggedOut = statusCode === DisconnectReason.loggedOut

      if (isLoggedOut) {
        this.shouldReconnect = false
        const message =
          '⚠️  Sessão encerrada (logout). Para reconectar:\n' +
          '    1. Delete a pasta auth/\n' +
          '    2. Reinicie o bot com npm run dev\n' +
          '    3. Pareie novamente'
        this.logger.warn(message)

        if (this.isFirstConnection) {
          this.isFirstConnection = false
          this.connectReject?.(new Error('WhatsApp logout — sessão inválida'))
          this.connectResolve = null
          this.connectReject = null
        }
        return
      }

      if (this.shouldReconnect && this.reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        this.reconnectAttempts++
        // Backoff exponencial: 3s, 6s, 12s, 24s, 48s
        const delayMs = BASE_RECONNECT_DELAY_MS * Math.pow(2, this.reconnectAttempts - 1)
        this.logger.warn(
          `Conexão encerrada (código ${statusCode ?? '?'}). ` +
          `Reconectando em ${delayMs / 1_000}s ` +
          `(tentativa ${this.reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})...`
        )
        setTimeout(() => void this.initSocket(), delayMs)
      } else if (this.shouldReconnect) {
        const message = `Não foi possível reconectar após ${MAX_RECONNECT_ATTEMPTS} tentativas. Reinicie o bot.`
        this.logger.error(message)

        if (this.isFirstConnection) {
          this.isFirstConnection = false
          this.connectReject?.(new Error(message))
          this.connectResolve = null
          this.connectReject = null
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // Pareamento
  // -------------------------------------------------------------------------

  private async handlePairing(qr: string): Promise<void> {
    if (this.pairingCodeSent) return

    if (this.pairingMethod === 'code') {
      if (!this.botPhone) {
        this.logger.error('BOT_PHONE não definido — não é possível solicitar código de pareamento')
        return
      }

      this.pairingCodeSent = true

      try {
        // Aguarda 2 segundos antes de solicitar — o socket precisa estar pronto
        await sleep(2_000)
        const code = await this.sock!.requestPairingCode(this.botPhone)

        // Formata como XXXX-XXXX para facilitar a leitura
        const formatted = code.match(/.{1,4}/g)?.join('-') ?? code

        // Exibe o código de forma bem visível no terminal
        this.logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        this.logger.info(`  🔑  Código de pareamento: ${formatted}`)
        this.logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        this.logger.info(`  No WhatsApp do número ${this.botPhone}:`)
        this.logger.info('  Configurações → Dispositivos vinculados')
        this.logger.info('  → Vincular com número de telefone')
        this.logger.info('  → Digite o código acima')
        this.logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        this.logger.info('  Aguardando pareamento...')
      } catch (err) {
        this.pairingCodeSent = false // permite tentar novamente se o QR renovar
        this.logger.error({ err }, 'Falha ao solicitar codigo de pareamento')
      }
    } else {
      // Metodo QR: exibir no terminal
      this.logger.info('QR de pareamento recebido.')
      this.logger.info(`QR data: ${qr}`)
      this.logger.info('Dica: mude para PAIRING_METHOD=code no .env para um fluxo mais simples.')
    }
  }

  // -------------------------------------------------------------------------
  // Distribuicao de mensagens
  // -------------------------------------------------------------------------

  private async dispatchMessage(msg: IncomingMessage): Promise<void> {
    for (const handler of this.handlers) {
      try {
        await handler(msg)
      } catch (err) {
        this.logger.error({ err }, 'Erro nao tratado em handler de mensagem')
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Utilitario
// ---------------------------------------------------------------------------

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
