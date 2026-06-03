# 004 - Nucleo de Comandos Neutro por Canal

## Contexto

O projeto comecou como bot de WhatsApp, mas os comandos sao independentes
do Baileys. Para suportar Discord sem duplicar handlers, o contrato de comando
nao deve viver dentro do Router nem depender do objeto bruto de uma plataforma.

## Decisao

Criar `src/core/commands.ts` com `IncomingCommand`, `CommandContext` e
`CommandHandler`.

O Router passa a ter duas entradas:

- `handle()`: compatibilidade com mensagens WhatsApp vindas do `WaClient`.
- `handleCommand()`: entrada comum para comandos normalizados por qualquer
  adaptador de canal.

Tambem foi criado `src/modules/registerCommands.ts` para manter a lista de
comandos fora do entrypoint.

## Consequencias

- Handlers importam tipos de `src/core/commands.ts`, nao de `src/core/router.ts`.
- O entrypoint fica focado em inicializacao de infraestrutura.
- `DiscordClient` converte eventos `messageCreate` em `IncomingCommand` e
  reutiliza o mesmo Router.
- Configuracao de conversas/canais fica em `src/core/channelSettings.ts` e
  na tabela `channels`.
- A tabela `groups` permanece apenas como legado migrado para `channels`.
