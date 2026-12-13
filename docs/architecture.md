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
  Commands --> Provider["content/provider.ts"]
  Provider --> Content["content/index.ts"]
  Provider --> ContentDB["content_items"]
  DiscordClient --> ContentSync["DiscordContentSync"]
  ContentSync --> ContentDB
  ContentSync --> Sources["content_sources"]
  Commands --> DB["Drizzle ORM"]
  Scheduler["scheduler/*"] --> DB
  Scheduler --> Broadcaster["Broadcaster"]
  Broadcaster --> Baileys
  Broadcaster --> DiscordClient
  Time["time.ts"] --> Scheduler
  Time --> Queue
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

## Disponibilidade Multi-Canal

1. `ConnectionSupervisor` inicia WhatsApp e Discord de forma independente; a indisponibilidade inicial de uma plataforma nao bloqueia a outra nem encerra o processo.
2. Falhas iniciais recebem backoff exponencial limitado a 60 segundos por plataforma. A sincronizacao de conteudo do Discord e auxiliar e nao invalida uma conexao bem-sucedida.
3. O Baileys reconecta continuamente apos falhas transitórias e, no encerramento controlado, fecha apenas o transporte com `end()` para preservar a sessao pareada.
4. O `DiscordClient` registra desconexao, retomada e reconexao do gateway; a biblioteca gerencia a retomada da sessao Discord.
5. Respostas de comandos usam o `reply` criado pelo adaptador de origem. Broadcasts iniciam entregas por canal em paralelo; a fila interna do WhatsApp continua serializada, sem atrasar Discord.

## Fluxo de Jobs

1. `src/index.ts` inicia `startReleaseCalendarSender` e `startPromoSender` apos a conexao.
2. `node-cron` agenda os jobs no timezone configurado.
3. Jobs leem canais ativos em `channels` e dados de releases ou promo no SQLite.
4. Datas, horas e janelas sao calculadas por `src/core/time.ts`.
5. `Broadcaster` entrega a mensagem ao cliente da plataforma correta e conta apenas envios aceitos.
6. No WhatsApp, `OutboundQueue` serializa, aplica jitter, simula presenca, respeita `RATE_LIMIT_OUTBOUND_PER_MIN` e bloqueia envios automaticos fora da janela horaria configurada.

## Fluxo de Conteudo Dinamico

1. Um dono registra uma mensagem oficial do Discord com `contentsource set <key> <lang> <message_id>`.
2. A tabela `content_sources` guarda `key`, idioma, guild, canal e mensagem-fonte.
3. `DiscordContentSync` busca a mensagem pelo `DiscordClient` e grava um snapshot em `content_items`.
4. O snapshot guarda `discord_text` original e `text` limpo para WhatsApp.
5. Comandos como `rules`, `labelrules`, `roles`, `levels`, `links`, `playlist` e `about` leem por `content/provider.ts`.
6. Se nao houver snapshot, o provider usa `src/content/index.ts` como fallback.
7. Quando a mensagem-fonte e editada no Discord, o listener de `MessageUpdate` sincroniza o snapshot automaticamente.

## Fluxo do Calendario de Releases

1. O SQLite e a fonte autoritativa dos proximos lancamentos; `!releases` le a mesma agenda no WhatsApp e no Discord.
2. Um dono configura uma unica vez o canal oficial com `!releases calendar [channel_id]` em um canal Discord habilitado para comandos.
3. Um dono envia `!releases update` seguido do calendario completo, por WhatsApp ou Discord. O parser exige bloco de mes/ano, data com `💿`, `Title` e `Artist` para cada lancamento.
4. A publicacao no canal Discord e atualizada antes da troca atomica da agenda local. Se o Discord recusar o envio, a agenda anterior permanece intacta.
5. A troca substitui toda a agenda futura e reconcilia as contagens de artistas. Depois de configurado, os comandos incrementais `addrelease`, `delrelease` e `clearreleases` ficam bloqueados para preservar uma unica fonte de verdade.
6. Ao concluir uma atualizacao, o bot publica o calendario no canal Discord configurado e o envia imediatamente a todos os grupos WhatsApp habilitados. Um job diario tambem reenvia a agenda atual somente no WhatsApp, no horario `RELEASE_CALENDAR_HOUR`.
6. O bot reutiliza e edita as mensagens que publicou no canal oficial; quando o calendario excede o limite de uma mensagem Discord, ele administra os trechos necessarios.

## Fluxo de Aliases de Mencao

1. Donos cadastram aliases com `alias set role Founder | <role_id>` ou `alias set channel guide-rules | <channel_id>`.
2. A tabela `mention_aliases` guarda o nome humano e o ID real do Discord.
3. Antes de enviar no Discord, `DiscordClient` troca `@Alias` e `#alias` por `<@id>`, `<@&role_id>` ou `<#channel_id>`.
4. `allowedMentions` permite users/roles, mas nao libera `@everyone` ou `@here`.
5. WhatsApp nao passa por essa renderizacao e continua recebendo texto humano.

## Decisoes Arquiteturais

- Baileys fica isolado atras de `WaClient` para reduzir acoplamento do resto do bot.
- Discord fica isolado em `DiscordClient` e entra no Router por `IncomingCommand`.
- Contratos de comandos ficam em `src/core/commands.ts`; handlers nao importam o Router.
- Configuracao de conversas/canais fica em `src/core/channelSettings.ts` e na tabela `channels`.
- Conteudo dinamico usa `content_sources` para fontes oficiais e `content_items` para snapshots consumidos pelos comandos.
- Aliases de mencao usam `mention_aliases` e so sao renderizados no envio Discord.
- Schedulers enviam por `Broadcaster`, nao por cliente de canal direto.
- Clientes de broadcast retornam `true/false` para diferenciar envio aceito de envio ignorado.
- Supervisores de conexao isolam disponibilidade e reconexao por plataforma; nenhum adaptador pode impedir o outro de iniciar.
- Datas e horas de negocio passam por `src/core/time.ts`; comandos e jobs nao devem usar UTC direto para regras locais.
- `src/modules/registerCommands.ts` concentra a lista de comandos registrados.
- SQLite foi escolhido por simplicidade operacional e volume esperado de um bot de grupo.
- Drizzle migrations ficam versionadas porque schema e historico precisam ser reproduziveis.
- Comandos ficam em `src/modules/<dominio>/commands` para evitar uma pasta unica gigante.
- Conteudo estatico de fallback fica em `src/content/index.ts`; comandos publicos leem via `src/content/provider.ts`.
- Lint e formatacao ficam fixados em `eslint.config.js` e `.prettierrc.json`.
- `auth/`, `data/`, `node_modules/` e artefatos em `archive/generated/` sao intencionalmente locais e ignorados pelo Git.
- Documentos historicos, relatorios, propostas e referencia externa ficam fora do fluxo principal em `archive/`.

## Estado Atual

- Typecheck passa com `npm.cmd run typecheck`.
- Lint passa com `npm.cmd run lint`.
- Testes passam com `npm.cmd run test:run`; a suite cobre conteudo, env, timezone e remocao de release.
- `WA_CLIENT=mock` usa `MockWaClient` e permite rodar sem conexao WhatsApp real.
- `groups` permanece como tabela legada; `channels` e a fonte multi-canal atual.
- `content_sources` e `content_items` sao a ponte atual para sincronizar mensagens oficiais do Discord com respostas do WhatsApp.
