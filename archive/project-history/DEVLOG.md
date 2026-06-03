# Spectro Bot — Development Log

Registro corrido de desenvolvimento: o que foi feito, o que deu errado e como foi corrigido.
Atualizado a cada commit significativo.

---

## 2026-05-30 — Sessão Opus 4.7

### Problema resolvido: isOwner() retornava sempre false
**Sintoma:** bot ignorava comandos do dono do grupo silenciosamente.
**Causa raiz:** resolução LID→telefone falhava porque o código usava `p.id` (que em grupos LID-mode é o próprio LID) em vez de `p.phoneNumber`.
**Solução:** `resolvePhoneAsync()` reescrito em 3 camadas:
1. Cache em memória
2. `sock.signalRepository.lidMapping.getPNForLID()` — API nativa do Baileys 7
3. Fallback via `groupMetadata` com campos corretos (`p.lid` + `p.phoneNumber`)

**Armadilha registrada:** `.env` não salvo (bolinha laranja no VS Code) → dotenv lê do disco → mudança sem efeito. Sempre Ctrl+S + reiniciar.

### Cleanup
- Removidos 7 logs `[DIAG]` temporários do `router.ts` e `baileysClient.ts`
- Logs de filtro silenciosos (grupo não autorizado, fromMe, etc.)
- Mantido: log `Executando comando` — audit trail útil em produção

---

## 2026-05-31 — Sessão Sonnet 4.6

### feat: feedback responses em todos os comandos
- `grupo.ts` (`!grupo` → `/group`): agora verifica estado atual antes de agir. Responde `groupOnAlready` / `groupOffAlready` se não houve mudança.
- `menu.ts`: feedback ao trocar idioma (`langSet`, `langAlready`, `langNoPermission`).
- `content/index.ts`: tipo `feedback` adicionado ao `CONTENT` com todas as strings nos 3 idiomas (EN, ES, BR).
- `/help → /menu` corrigido nas strings de ativação de grupo.

**Problema:** Edit tool truncava arquivos grandes. Solução: reescritas via bash `cat >` ou Python para arquivos acima de ~50 linhas.

---

### feat: boas-vindas automáticas (`/welcome`)
- Coluna `welcome_enabled` adicionada à tabela `groups` (migration `0002`).
- Evento `group-participants.update` do Baileys 7 escutado em `baileysClient.ts`.
- `pushNameCache` populado a partir de `messages.upsert` (para uso futuro em mensagens de adeus).
- Comando `/welcome on/off` — apenas admins do bot. Ativa por grupo individualmente.
- Aliases removidos: comandos são sempre em inglês, respostas no idioma do grupo.

**Problema:** `GroupParticipant.participants` em Baileys 7 é `GroupParticipant[]`, não `string[]`. Corrigido mapeando `.phoneNumber ?? .id`.

**Decisão:** mensagem de adeus removida a pedido — bot não avisa quando alguém sai.

---

### fix: acentuação em `content/index.ts`
Arquivo original sem acentos (possível artifact de encoding anterior).
Corrigidos todos os textos em PT-BR, ES e EN — `não`, `lançamento`, `Português`, `já está`, `Você`, `están`, `más`, `Español`, etc.
**Regra permanente:** sempre usar acentuação correta ao editar `content/index.ts`.

---

### feat: comando `/group` (renomeado de `/grupo`)
Todos os comandos em inglês por decisão de design.
- `router.ts`: exceção `isGroupCommand` atualizada de `'grupo'` para `'group'`
- `content/index.ts`: todas as referências `${env.BOT_PREFIX}grupo` → `${env.BOT_PREFIX}group`

---

### feat: `/help` completo com seções público/admin
- Seção pública: todos os comandos com descrição no idioma do grupo
- Seção admin: aparece automaticamente se o remetente for admin/owner
- `!help` hardcoded substituído por stub — agora usa `CONTENT[ctx.lang].help + adminHelp`

---

### feat: fase 1 — releases, ranking, levels, roles

**Schema:**
- Tabela `releases`: `id`, `date` (YYYY-MM-DD), `title`, `artist`, `created_at`, `updated_at`
- Tabela `artists`: `id`, `name`, `releases_count`, `created_at`, `updated_at`
- Migration `0003` com `statement-breakpoint` (better-sqlite3 não aceita múltiplos statements sem separador)

**Problema:** migration `0003` inicialmente sem `statement-breakpoint` → erro `The supplied SQL string contains more than one statement`. Corrigido adicionando `--> statement-breakpoint` entre os dois `CREATE TABLE`.

**Problema:** conteúdo ES aparecia na seção BR do `content/index.ts`. Causa: Python `str.replace()` substituiu todas as ocorrências da mesma string, incluindo o final do bloco ES que havia sido inserido com texto idêntico. Solução: script de deduplicação por seção usando posições de índice.

**Comandos adicionados:**
- `/releases` — próximos lançamentos (data >= hoje)
- `/addrelease YYYY-MM-DD | Title | Artist` — admin
- `/delrelease <id>` ou `/delrelease <título>` — admin, busca exata + parcial
- `/clearreleases` — limpa tudo + reseta sequência de ID
- `/clearreleases YYYY-MM` — limpa mês específico
- `/ranking` — ranking de artistas com medalhas nos top 3
- `/addartist Name | count` — upsert de artista
- `/delartist Name` — remoção de artista
- `/levels` — sistema de XP (estático, sem links do Discord)
- `/roles` — hierarquia de cargos (estático)

**fix: IDs não resetavam após `/clearreleases`**
SQLite AUTOINCREMENT não reseta ao deletar. Solução: `DELETE FROM sqlite_sequence WHERE name = 'releases'` executado após o clear total.

**fix: anti-duplicata em `/addrelease`**
Verificação `WHERE date = ? AND title = ?` antes do INSERT. Responde `releaseAlreadyExists` se já existir.

**Seed:** script `scripts/seed.ts` com 12 releases de junho 2026 e 17 artistas do ranking inicial. Não pode rodar via `npx tsx` no sandbox Linux (node_modules com binários Windows). Inserção feita via comandos `/addrelease` no WhatsApp ou via Python diretamente no SQLite.

---

### feat: release notifier scheduler
- `node-cron` já era dependência do projeto.
- `RELEASE_NOTIFY_HOUR=0` adicionado ao `.env` (meia-noite, horário Brasília).
- `AUTOMATED_MESSAGES_START_HOUR=0` ajustado para não bloquear envio de meia-noite.
- Job diário: verifica `releases WHERE date = hoje`, notifica todos os grupos ativos no idioma de cada grupo, remove os releases notificados do banco.
- Mensagem trilíngue: `releaseNotification` em EN/ES/BR.

---

### Prefixo alterado de `!` para `/`
Apenas `.env` precisa mudar (`BOT_PREFIX=/`). Todo o código usa `${env.BOT_PREFIX}`.

---

## Próximos itens planejados

- Sistema de ranking atualizado automaticamente via integração (futuro)
- Integração Discord (bot lê do mesmo banco SQLite ou via API REST)
- Feature flags por grupo (ligar/desligar comandos sem redeploy)
- Scheduler com node-cron para lembretes/comunicados agendados
- Sistema de testes com Vitest (comandos puros + camada de permissões)
- Comando `!whoami` / `!groupid` para descobrir JID do grupo oficial
