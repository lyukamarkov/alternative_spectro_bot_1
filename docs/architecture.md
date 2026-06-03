# Arquitetura

Spectro Bot usa uma arquitetura modular por dominio. O entrypoint registra comandos, conecta os clientes WhatsApp e Discord, inicia schedulers e deixa o router decidir quando uma mensagem deve virar comando.

## Diagrama

```mermaid
flowchart TD
  WA["WhatsApp"] --> Baileys["BaileysClient"]
  Discord["Discord"] --> DiscordClient["DiscordClient"]
  Baileys --> Incoming["IncomingCommand"]
  DiscordClient --> Incoming
  Incoming --> Router["Router"]
  Registry["registerCommands"] --> Router
  Router --> Perms["permissions.ts"]
  Router --> Settings["channelSettings.ts"]
  Router --> Commands["modules/*/commands"]
  Commands --> Content["content/index.ts"]
  Commands --> DB["Drizzle ORM"]
  Scheduler["scheduler/*"] --> DB
  Scheduler --> Broadcaster["Broadcaster"]
  Broadcaster --> Baileys
  Broadcaster --> DiscordClient
  Commands --> Baileys
  Commands --> DiscordClient
  Baileys --> Queue["OutboundQueue"]
  Queue --> WA
  DiscordClient --> Discord
  DB --> SQLite["SQLite data/spectro.db"]
  Schema["db/schema.ts"] --> Migrations["migrations/"]
  Migrations --> SQLite
```

## Fluxo de Mensagem

1. WhatsApp entrega eventos ao `BaileysClient`; Discord entrega eventos ao `DiscordClient`.
2. O adaptador do canal normaliza a mensagem para `IncomingCommand`.
3. No WhatsApp, `Router.handle()` resolve o telefone do remetente quando o Baileys entrega JIDs `@lid`.
4. No Discord, `DiscordClient` inclui user ID, role IDs, guild ID e channel ID.
5. O estado do canal vem de `channelSettings.ts` e da tabela `channels`.
6. `Router.handleCommand()` aplica rate limit, grupo habilitado, permissao e despacho.
7. Handler de comando recebe `CommandContext` de `src/core/commands.ts`.
8. Handler consulta banco e conteudo quando necessario.
9. Resposta sai pelo cliente do canal. WhatsApp passa por `OutboundQueue`; Discord envia pelo `DiscordClient`.

## Fluxo de Jobs

1. `src/index.ts` inicia `startReleaseNotifier` e `startPromoSender` apos a conexao.
2. `node-cron` agenda os jobs no timezone configurado.
3. Jobs leem canais ativos em `channels` e dados de releases ou promo no SQLite.
4. `Broadcaster` entrega a mensagem ao cliente da plataforma correta.
5. No WhatsApp, `OutboundQueue` bloqueia envios automaticos fora da janela horaria configurada.

## Decisoes Arquiteturais

- Baileys fica isolado atras de `WaClient` para reduzir acoplamento do resto do bot.
- Discord fica isolado em `DiscordClient` e entra no Router por `IncomingCommand`.
- Contratos de comandos ficam em `src/core/commands.ts`; handlers nao importam o Router.
- Configuracao de conversas/canais fica em `src/core/channelSettings.ts` e na tabela `channels`.
- Schedulers enviam por `Broadcaster`, nao por cliente de canal direto.
- `src/modules/registerCommands.ts` concentra a lista de comandos registrados.
- SQLite foi escolhido por simplicidade operacional e volume esperado de um bot de grupo.
- Drizzle migrations ficam versionadas porque schema e historico precisam ser reproduziveis.
- Comandos ficam em `src/modules/<dominio>/commands` para evitar uma pasta unica gigante.
- Conteudo enviado ao grupo fica centralizado em `src/content/index.ts` para manter idiomas sincronizados.
- `auth/`, `data/` e `reference/` sao intencionalmente locais e ignorados pelo Git.

## Estado Atual

- Typecheck passa com `npm.cmd run typecheck`.
- Testes ainda nao estao prontos: `vitest` descobre testes Jest dentro de `reference/`.
- `WA_CLIENT=mock` usa `MockWaClient` e permite rodar sem conexao WhatsApp real.
- `groups` permanece como tabela legada; `channels` e a fonte multi-canal atual.
