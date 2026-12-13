# Spectro Bot

Spectro Bot e o bot privado multi-canal da Ruz Records. Ele conecta no WhatsApp via Baileys e, opcionalmente, no Discord via discord.js. Os dois canais compartilham o mesmo Router, os mesmos comandos, o mesmo banco SQLite/Drizzle e o mesmo conteudo trilingue em `src/content/index.ts`.

## Como Rodar Localmente

1. Instale Node.js 20 ou superior.
2. Rode `npm install`.
3. Copie `.env.example` para `.env`.
4. Preencha `BOT_OWNERS`, `BOT_PHONE` e demais variaveis reais no `.env`.
5. Para Discord, preencha `DISCORD_ENABLED=true`, `DISCORD_TOKEN`, `DISCORD_GUILD_ID` e owners/admins por ID.
6. Rode `npm.cmd run db:migrate` se precisar aplicar migrations manualmente.
7. Rode `npm.cmd run dev`.
8. No primeiro pareamento WhatsApp, siga o codigo ou QR exibido no terminal.

Para rodar sem conectar WhatsApp real, use `WA_CLIENT=mock`. Isso e util para validar Discord ou comandos sem parear Baileys.

Para hospedar e rodar o bot direto de um celular Android via Termux, veja `docs/termux.md` e os scripts `scripts/termux-setup.sh` / `scripts/termux-start.sh`. E um caminho adicional; nao substitui o fluxo acima.

## Estrutura

```text
/
|-- src/                         Codigo-fonte do bot
|   |-- config/                  Validacao de variaveis de ambiente
|   |-- content/                 Textos enviados pelo bot em US, ES e BR
|   |-- core/                    Router, permissoes, clientes, broadcast e envio
|   |-- db/                      Conexao SQLite, schema Drizzle e seeds internos
|   |-- modules/                 Comandos e eventos organizados por dominio
|   `-- scheduler/               Jobs diarios de releases e promo
|-- migrations/                  Historico versionado do schema SQLite
|-- scripts/                     Scripts operacionais manuais
|-- docs/                        Documentacao tecnica atual
|-- archive/                     Historico, relatorios e artefatos fora do fluxo principal
|   |-- project-history/         Briefings e handoffs historicos
|   |-- reports/                 Relatorios e documentos de sessao
|   |-- proposals/               Propostas e textos de planejamento
|   |-- generated/               Builds e artefatos gerados arquivados
|   `-- external-reference/      Codigo externo de consulta arquivado
|-- auth/                        Sessao local do WhatsApp, ignorada pelo Git
|-- data/                        Banco SQLite local, ignorado pelo Git
`-- node_modules/                Dependencias locais, ignoradas pelo Git
```

## Convencoes

- Use TypeScript ESM com imports terminando em `.js`.
- Acesse configuracao somente via `src/config/env.ts`.
- Comandos recebem `CommandContext`; handlers nao dependem de objetos brutos do WhatsApp ou Discord.
- Permissoes passam por `src/core/permissions.ts`.
- Configuracao de conversas/canais passa por `src/core/channelSettings.ts`.
- Envio WhatsApp passa por `WaClient` e `OutboundQueue`; envio Discord passa por `DiscordClient`.
- Jobs automaticos enviam por `Broadcaster`, nao por cliente direto.
- Datas, horas e janelas operacionais passam por `src/core/time.ts`.
- Mudancas de banco passam por `src/db/schema.ts` e nova migration Drizzle.
- Conteudo estatico de fallback fica em `src/content/index.ts`.
- Comandos publicos de informacao devem ler conteudo por `src/content/provider.ts`.
- Fontes oficiais do Discord ficam em `content_sources`; snapshots consumidos pelos comandos ficam em `content_items`.
- Aliases humanos para mencoes Discord ficam em `mention_aliases` e sao renderizados somente no `DiscordClient`.
- Rode `npm.cmd run lint`, `npm.cmd run typecheck` e `npm.cmd run test:run` antes de entregar mudancas de codigo.
- Documentacao do projeto fica em portugues. Mensagens do bot podem ser multilingues.

## O Que Nao Fazer

- Nao commitar `.env`, `auth/`, `data/`, `logs/`, `archive/external-reference/` ou qualquer arquivo com JIDs, telefones reais, tokens Discord ou chaves de sessao.
- Nao enviar mensagem diretamente pelo socket Baileys fora da fila de outbound.
- Nao espalhar regras de permissao fora de `src/core/permissions.ts`.
- Nao editar migrations antigas ja aplicadas; crie uma nova migration.
- Nao apagar arquivos historicos direto; mova para `archive/` quando precisarem sair do fluxo principal.
- Nao assumir que JIDs de grupo sempre contem telefone. No Baileys 7, participantes podem chegar como `@lid`.
- Nao deixar referencia externa arquivada entrar no escopo de testes do projeto.

## Como Contribuir

Para adicionar um comando, crie ou use um modulo em `src/modules/<dominio>/commands/`, implemente um handler que recebe `CommandContext` e registre o comando em `src/modules/registerCommands.ts`.

Para adicionar estado persistente, atualize `src/db/schema.ts`, gere uma migration com `npm.cmd run db:generate` e documente a decisao em `docs/decisions/` se ela mudar a arquitetura.

Para adicionar texto enviado aos canais, edite `src/content/index.ts` mantendo as chaves de idioma `us`, `es` e `br` sincronizadas.

Para investigar comportamento do Baileys, consulte `archive/external-reference/reference/` localmente, mas nao importe nada de la no projeto.
