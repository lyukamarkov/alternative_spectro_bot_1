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
|-- archive/project-history/     Briefings e handoffs historicos arquivados
|-- auth/                        Sessao local do WhatsApp, ignorada pelo Git
|-- data/                        Banco SQLite local, ignorado pelo Git
`-- reference/                   Codigo externo de consulta, ignorado pelo Git
```

## Convencoes

- Use TypeScript ESM com imports terminando em `.js`.
- Acesse configuracao somente via `src/config/env.ts`.
- Comandos recebem `CommandContext`; handlers nao dependem de objetos brutos do WhatsApp ou Discord.
- Permissoes passam por `src/core/permissions.ts`.
- Configuracao de conversas/canais passa por `src/core/channelSettings.ts`.
- Envio WhatsApp passa por `WaClient` e `OutboundQueue`; envio Discord passa por `DiscordClient`.
- Jobs automaticos enviam por `Broadcaster`, nao por cliente direto.
- Mudancas de banco passam por `src/db/schema.ts` e nova migration Drizzle.
- Conteudo enviado aos canais fica em `src/content/index.ts`.
- Documentacao do projeto fica em portugues. Mensagens do bot podem ser multilingues.

## O Que Nao Fazer

- Nao commitar `.env`, `auth/`, `data/`, `logs/`, `reference/` ou qualquer arquivo com JIDs, telefones reais, tokens Discord ou chaves de sessao.
- Nao enviar mensagem diretamente pelo socket Baileys fora da fila de outbound.
- Nao espalhar regras de permissao fora de `src/core/permissions.ts`.
- Nao editar migrations antigas ja aplicadas; crie uma nova migration.
- Nao apagar arquivos historicos direto; mova para `archive/` quando precisarem sair do fluxo principal.
- Nao assumir que JIDs de grupo sempre contem telefone. No Baileys 7, participantes podem chegar como `@lid`.
- Nao deixar `reference/` entrar no escopo de testes do projeto.

## Como Contribuir

Para adicionar um comando, crie ou use um modulo em `src/modules/<dominio>/commands/`, implemente um handler que recebe `CommandContext` e registre o comando em `src/modules/registerCommands.ts`.

Para adicionar estado persistente, atualize `src/db/schema.ts`, gere uma migration com `npm.cmd run db:generate` e documente a decisao em `docs/decisions/` se ela mudar a arquitetura.

Para adicionar texto enviado aos canais, edite `src/content/index.ts` mantendo as chaves de idioma `us`, `es` e `br` sincronizadas.

Para investigar comportamento do Baileys, consulte `reference/` localmente, mas nao importe nada de la no projeto.
