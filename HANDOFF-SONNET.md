# Handoff — Sessão Opus 2026-05-30

Documento de transição do chat em **Opus 4.7** para o chat em **Sonnet** do projeto **Spectro Bot**. Cole/anexe este arquivo na próxima conversa do outro chat para garantir continuidade total de contexto.

---

## Resumo executivo

Sessão focou em resolver um bug específico de permissões: o sistema `isOwner()` retornava sempre `false` para o dono do grupo de teste, fazendo o bot ignorar comandos administrativos silenciosamente.

**Causa raiz:** resolução LID → telefone falhava no Baileys 7 porque o código usava campos errados de `Contact`/`GroupParticipant` e ignorava a API nativa `signalRepository.lidMapping`.

**Resultado:** bot funcionando ponta a ponta. `!grupo on` ativa o grupo e responde *"Bot activated in this group. Send !help to see available commands."* ✅

---

## Diagnóstico técnico — o bug do LID

### Sintoma observado

Logs `[DIAG]` do router mostravam:

```
senderJid: "184366386954410@lid"
senderPhone: ""   ← vazio (deveria ser o telefone)
```

`isOwner("")` retornava `false` → comando ignorado silenciosamente.

### Análise

No Baileys 7, mensagens em grupos com `addressingMode='lid'` chegam com `msg.key.participant` no formato LID (`184366386954410@lid`) em vez do formato clássico (`5511...@s.whatsapp.net`). Para verificar permissões contra `BOT_OWNERS` (que contém números de telefone), é preciso resolver LID → telefone.

O código original tinha **três problemas encadeados:**

**1. Iterar `meta.participants` usando os campos errados.** O `Contact` do Baileys 7 tem três campos relevantes:
- `id` — pode ser LID ou PN; em grupos LID-mode **É o próprio LID**
- `lid` — explicitamente o LID
- `phoneNumber` — explicitamente o JID com telefone (`@s.whatsapp.net`)

Código original chamava `jidToPhone(p.id)` que retorna `""` para JIDs `@lid`, depois `if (!phone) continue` → o loop nunca populava o mapa.

**2. Ignorar a API nativa.** A classe `LIDMappingStore` (em `Signal/lid-mapping.ts`) expõe:
- `getPNForLID(lid: string): Promise<string | null>` — resolução LID → PN
- `getLIDForPN(pn: string): Promise<string | null>` — inverso
- Cache LRU interno + storage persistente em `auth/` + fallback USync (consulta servidores do WhatsApp)

Acessível via `sock.signalRepository.lidMapping.getPNForLID(jid)`. A própria Baileys usa internamente em `messages-recv.ts` e `messages-send.ts`. Tipo retornado pelo socket: `SignalRepositoryWithLIDStore` (`Types/Signal.ts:82`).

**3. Mesmo bug no `contacts.upsert` listener** — usava `contact.id` em vez de `contact.phoneNumber`.

---

## Solução aplicada

### Arquivo `src/core/baileys/baileysClient.ts`

Refatorei `resolvePhoneAsync()` em três camadas, em ordem de preferência:

1. **Cache rápido em memória** — `resolvePhone()` síncrono, igual antes.
2. **API nativa do Baileys** — `sock.signalRepository.lidMapping.getPNForLID(senderJid)`. Cache LRU + storage persistente + fallback USync. **Caminho primário.**
3. **Fallback via `groupMetadata`** — iteração corrigida usando `p.lid` + `p.phoneNumber`, e aproveitamento de `meta.ownerPn` como atalho para o dono do grupo.

Adicionei método helper `cacheLid(lid, phone)` que normaliza armazenamento com e sem sufixo de device (`184366...:36@lid` e `184366...@lid`).

Corrigi também o listener `contacts.upsert` para usar `contact.phoneNumber` como fonte autoritativa do PN, caindo para `contact.id` apenas se ele for `@s.whatsapp.net`.

### Arquivo `src/core/router.ts`

Removidos 6 logs `[DIAG]` temporários:
- `"mensagem chegou ao router"`
- `"filtrado: nao e grupo"`
- `"filtrado: participant vazio"`
- `"filtrado: fromMe"`
- `"texto extraido"`
- `"telefone resolvido"`

Filtros silenciosos agora apenas retornam sem log (comportamento limpo para produção).
**Mantido:** log `'Executando comando'` — audit trail operacional útil.

Removido também 1 log `[DIAG]` em `baileysClient.ts` no `messages.upsert`.

### Arquivo `.env`

Atualizado `BOT_OWNERS` para incluir o telefone real do testador (DDD 61):

```
BOT_OWNERS=556196850754,5524927532570
```

---

## Armadilhas encontradas no caminho

### 1. Arquivo `.env` não salvo (uma rodada perdida de debug)

VS Code exibia bolinha laranja `●` na aba do `.env` indicando alterações não salvas. dotenv lê o arquivo **do disco** no startup — então a edição não salva não tem efeito. `isOwner()` continuava retornando false com o valor antigo.

**Lição:** ao editar `.env`, sempre fazer dois passos:
1. Ctrl+S (salvar)
2. Ctrl+C + `npm run dev` (reiniciar bot)

Considerar habilitar Auto-Save no VS Code para eliminar essa classe de problema.

### 2. Confusão entre BOT_PHONE e BOT_OWNERS

Inicialmente o `.env` tinha o **mesmo número** em `BOT_PHONE` e `BOT_OWNERS`. Conceitos diferentes:

- **`BOT_PHONE`** = o chip do bot (a quem ele está pareado, p/ exibir código de pareamento)
- **`BOT_OWNERS`** = quem manda comandos (telefones pessoais dos donos humanos)

São números **distintos** em uso real.

---

## Estado atual do projeto

### Funcionando ponta a ponta

- Conexão WhatsApp via Baileys 7.0.0-rc13 (`PAIRING_METHOD=code`)
- Resolução LID → telefone via API nativa (`signalRepository.lidMapping`)
- Validação de env com zod (`src/config/env.ts`)
- Banco SQLite + Drizzle ORM com migrations automáticas (`src/db/`)
- Router de comandos com permissões (`src/core/router.ts`)
- Comandos registrados: `!grupo` (on/off), `!ping`
- Fila de envio com jitter anti-ban (`src/core/outbound.ts`)
- Shutdown gracioso em SIGINT/SIGTERM

### Pendente de commit

- `src/core/baileys/baileysClient.ts` — LID fix
- `src/core/router.ts` — cleanup DIAGs

**Comando para commitar agora:**

```bash
git add .
git commit -m "fix: resolve LID via signalRepository.lidMapping + cleanup diag logs"
git push
```

GCM já está cacheado — não vai pedir autenticação.

---

## Memória persistente atualizada

Salvei dois arquivos novos na memória persistente do projeto (acessível por **qualquer Claude em qualquer modelo** que abrir esta pasta):

1. **`baileys_lid_resolution.md`** — referência técnica completa de como resolver LID no Baileys 7. Inclui a API correta, campos do `Contact`, e armadilhas conhecidas.

2. **`feedback_env_change_workflow.md`** — lembrete operacional sobre salvar `.env` + reiniciar bot.

Sonnet vai abrir a próxima sessão **já sabendo** dessas duas coisas — não preciso re-explicar.

---

## Próximos passos sugeridos

Em ordem de prioridade técnica:

1. **Commit + push** das mudanças desta sessão (comando acima).
2. **Validação do `RUZ_GROUP_ID`** — atualmente está com placeholder all-zeros no `.env`. Adicionar comando admin tipo `!whoami` ou `!groupid` que imprime o JID do grupo atual (descobrir o ID real do grupo oficial da Ruz Records quando o bot for adicionado lá).
3. **Continuar Fase 2/3** — adicionar comandos públicos em inglês com aliases em PT:
   - `!help` (alias: `!ajuda`)
   - `!releases` (alias: `!lancamentos`)
   - `!week` (alias: `!semana`)
   - `!rules` (alias: `!regras`)
   - `!playlist`
   - `!links`
   - `!schedule` (alias: `!agenda`)

   Todos lendo de tabelas no SQLite via Drizzle. Conteúdo gerenciado pelos admins.
4. **Comandos admin (setters de conteúdo)** com audit log em tabela própria.
5. **Feature flags em tabela** — ligar/desligar comandos sem redeploy.
6. **Scheduler** com node-cron — lembretes automáticos, comunicados, dentro da janela horária (8h-23h) com jitter.
7. **Sistema de testes** com Vitest — começar pelos comandos puros e pela camada de permissões.

---

## Contexto consolidado em memória

Para Sonnet — todos os arquivos abaixo estão na memória persistente e não precisam ser repassados manualmente:

- `project_spectro_bot.md` — escopo do bot, decisões arquiteturais, stack, expansões futuras antecipadas
- `security_spectro_bot.md` — plano de segurança completo (proteção `auth/`, rate limit, anti-ban, LGPD, hardening)
- `feedback_spectro_bot_workflow.md` — workflow preferido do Ruz: análise → confirmação → execução
- `feedback_ruz_communication_style.md` — comunicação pedagógica, passo a passo, sem jargão
- `baileys_lid_resolution.md` — fix técnico desta sessão (acima)
- `feedback_env_change_workflow.md` — lição operacional sobre `.env`

---

## Detalhes operacionais do bot rodando agora

- **Bot pareado com:** `5524927532570` (chip dedicado)
- **Dono testador:** `556196850754` (telefone pessoal do Ruz, DDD 61)
- **Grupo de teste:** `120363426514425527@g.us` (Spectro Test)
- **PAIRING_METHOD:** `code` (numérico 8 dígitos)
- **Idioma do bot:** inglês (decisão da liderança da gravadora)
- **Aliases:** PT como atalhos discretos, respostas sempre em EN

---

*Fim do handoff. Boa continuação!*
