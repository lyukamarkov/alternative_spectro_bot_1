# 005 - Integracao WhatsApp + Discord Opcao C

## Contexto

O Spectro Bot precisava estar presente no WhatsApp e no Discord da Ruz Records,
respondendo aos mesmos comandos e usando o mesmo banco SQLite.

## Decisao

Implementar a opcao C: bot presente nos dois canais.

- WhatsApp continua isolado em `BaileysClient` atras de `WaClient`.
- Discord entra por `DiscordClient`, usando `discord.js`.
- Os dois adaptadores convertem mensagens para `IncomingCommand`.
- O `Router` continua sendo o unico despachante de comandos.
- Conversas/canais autorizados ficam na tabela `channels`.
- Jobs automaticos enviam por `Broadcaster`.

## Consequencias

- Comandos publicos e administrativos sao compartilhados entre plataformas.
- Permissoes agora aceitam telefone/JID no WhatsApp e user IDs/role IDs no Discord.
- `DISCORD_ENABLED=false` mantem o Discord desligado por padrao.
- `WA_CLIENT=mock` permite rodar sem abrir sessao WhatsApp real.
- A tabela `groups` fica como legado migrado para `channels`.
