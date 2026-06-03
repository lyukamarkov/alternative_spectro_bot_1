# Briefing tecnico — Spectro Bot: resolver LID no Baileys 7

## Contexto do projeto

Bot oficial de WhatsApp para a gravadora Ruz Records.
Stack: Node 24, TypeScript ESM estrito, Baileys 7.0.0-rc13, SQLite + Drizzle ORM, pino.
Pasta do projeto: C:\Bots\WhatsApp Bots\Spectro Bot

O bot esta conectado e funcionando. O problema e especifico ao sistema de permissoes.


## O problema

No Baileys 7, mensagens de grupo chegam com `msg.key.participant` no formato LID:

    "184366386954410@lid"

...em vez do formato classico com telefone:

    "5524927532570:1@s.whatsapp.net"

O sistema de permissoes precisa saber se o remetente e um dono do bot
(comparando com BOT_OWNERS no .env, que contem numeros como "5524927532570").
Como o LID e opaco (nao contem o numero de telefone diretamente), a resolucao
LID -> telefone falha e `isOwner()` retorna false para o dono real.


## O que os logs mostram

Quando o dono envia `!grupo on` no grupo de teste:

    [DIAG] texto extraido
      text: "!grupo on"
      senderJid: "184366386954410@lid"

    [DIAG] telefone resolvido
      senderJid: "184366386954410@lid"
      senderPhone: ""   <-- aqui esta o problema

O senderPhone esta sempre vazio. O comando e ignorado silenciosamente porque
isOwner("") retorna false.


## O que foi tentado

1. contacts.upsert — evento nao esta disparando com dados de LID nesta sessao
2. resolvePhoneAsync via sock.groupMetadata() — implementado mas senderPhone
   continua vazio (groupMetadata nao parece ter o campo `lid` nos participantes,
   ou o mapeamento nao esta encontrando o senderJid correto)


## Arquivos relevantes

Todos estao em src/core/:

### permissions.ts
Funcoes isOwner(), isBotAdmin() e jidToPhone().
jidToPhone() retorna "" para JIDs @lid — e ai que a permissao falha.

### waClient.ts
Interface WaClient com os metodos:
- resolvePhone(jid): string  -- sincrono, usa cache
- resolvePhoneAsync(groupJid, senderJid): Promise<string>  -- async, usa groupMetadata

### baileys/baileysClient.ts
Implementacao principal. Contem:
- lidToPhone: Map<string, string>  -- cache LID -> telefone
- contacts.upsert listener -- tenta popular o mapa, mas nao esta recebendo dados
- resolvePhone() -- consulta o cache
- resolvePhoneAsync() -- chama sock.groupMetadata() como fallback

### router.ts
Usa `await client.resolvePhoneAsync(groupJid, senderJid)` antes de chacar
isOwner(). O log [DIAG] confirma que senderPhone esta chegando vazio.


## Conteudo atual dos arquivos

### src/core/permissions.ts

```typescript
import { env } from '../config/env.js'

export function jidToPhone(jid: string): string {
  if (!jid || jid.endsWith('@lid')) return ''
  return jid.split('@')[0]?.split(':')[0] ?? ''
}

export function isOwner(jid: string): boolean {
  const phone = jidToPhone(jid)
  if (!phone) return false
  return env.BOT_OWNERS.includes(phone)
}

export function isBotAdmin(jid: string): boolean {
  const phone = jidToPhone(jid)
  if (!phone) return false
  return env.BOT_ADMINS.includes(phone) || env.BOT_OWNERS.includes(phone)
}
```

### src/core/waClient.ts

```typescript
import type { proto } from 'baileys'

export type IncomingMessage = proto.IWebMessageInfo
export type MessageHandler = (msg: IncomingMessage) => void | Promise<void>

export interface WaClient {
  connect(): Promise<void>
  disconnect(): Promise<void>
  onMessage(handler: MessageHandler): void
  sendText(jid: string, text: string, automated?: boolean): void
  resolvePhone(jid: string): string
  resolvePhoneAsync(groupJid: string, senderJid: string): Promise<string>
}
```

### src/core/baileys/baileysClient.ts (trechos relevantes)

```typescript
// Mapa LID -> telefone
private readonly lidToPhone = new Map<string, string>()

// Listener de contatos (nao esta populando o mapa)
if (events['contacts.upsert']) {
  for (const contact of events['contacts.upsert']) {
    if (contact.lid && contact.id) {
      const phone = jidToPhone(contact.id)
      if (phone) {
        this.lidToPhone.set(contact.lid, phone)
        this.lidToPhone.set(contact.lid.replace(/:\d+@lid$/, '@lid'), phone)
      }
    }
  }
}

// resolvePhone: consulta o cache
resolvePhone(jid: string): string {
  if (!jid) return ''
  if (jid.endsWith('@lid')) return this.lidToPhone.get(jid) ?? ''
  return jidToPhone(jid)
}

// resolvePhoneAsync: fallback via groupMetadata
async resolvePhoneAsync(groupJid: string, senderJid: string): Promise<string> {
  const cached = this.resolvePhone(senderJid)
  if (cached) return cached
  if (!this.sock || !senderJid.endsWith('@lid')) return ''
  try {
    const meta = await this.sock.groupMetadata(groupJid)
    for (const p of meta.participants) {
      if (!p.id) continue
      const phone = jidToPhone(p.id)
      if (!phone) continue
      if (p.lid) {
        this.lidToPhone.set(p.lid, phone)
        this.lidToPhone.set(p.lid.replace(/:\d+@lid$/, '@lid'), phone)
      }
    }
    return this.lidToPhone.get(senderJid) ?? ''
  } catch (err) {
    this.logger.warn({ err }, 'groupMetadata falhou')
    return ''
  }
}
```

### src/core/router.ts (trecho do handle())

```typescript
// Resolve o telefone — Baileys 7 usa @lid em grupos
const senderPhone = await client.resolvePhoneAsync(groupJid, senderJid)
// -> senderPhone esta chegando como "" mesmo para o dono

const senderIsOwner = isOwner(senderPhone || senderJid)
// -> retorna false porque nem senderPhone nem senderJid resolvem para o telefone

if (!groupEnabled) {
  if (isGroupCommand && senderIsOwner) {
    // so chega aqui se isOwner = true
  } else {
    return // cai aqui — ignora o comando
  }
}
```


## O que o Opus precisa fazer

Encontrar uma forma confiavel de mapear `"184366386954410@lid"` para
`"5524927532570"` no contexto do Baileys 7.0.0-rc13.

Possibilidades a investigar:
- O campo `lid` em `meta.participants` pode ter formato diferente do esperado
  (ex: "184366386954410:36@lid" vs "184366386954410@lid")
- Pode haver outro evento do Baileys que fornece o mapeamento
- Pode ser necessario logar o objeto completo de um participante do groupMetadata
  para ver os campos reais
- Pode ser necessario uma abordagem diferente (ex: armazenar o proprio LID como
  identificador de dono em vez de telefone)

O numero do dono e: 5524927532570
O LID confirmado do dono e: 184366386954410@lid
