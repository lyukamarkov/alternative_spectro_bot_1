# Spectro Bot

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6)
![SQLite](https://img.shields.io/badge/SQLite-Drizzle-003B57)
![WhatsApp](https://img.shields.io/badge/WhatsApp-Baileys-25D366)
![Discord](https://img.shields.io/badge/Discord-discord.js-5865F2)

Bot privado multi-canal da Ruz Records para WhatsApp e Discord, com comandos publicos, administracao de canais, calendario de releases, ranking de artistas, boas-vindas e divulgacao automatica usando o mesmo SQLite.

## Como Rodar

```powershell
npm install
Copy-Item .env.example .env
npm.cmd run dev
```

Preencha o `.env` antes de iniciar. Em producao ou shells sem restricao de PowerShell, `npm run dev` tambem funciona.

Para habilitar Discord, configure `DISCORD_ENABLED=true`, `DISCORD_TOKEN`, `DISCORD_GUILD_ID` e os IDs de owners/admins no `.env`. O bot usa comandos prefixados e requer Message Content Intent no Discord Developer Portal.

Para testar somente Discord sem parear WhatsApp, use `WA_CLIENT=mock`. Depois de convidar o bot ao servidor, ative o canal com `<prefix>channel on`, por exemplo `!channel on` quando `BOT_PREFIX=!`.

## Conteudo Sincronizado do Discord

Com Discord habilitado, donos podem apontar comandos de conteudo para mensagens oficiais do servidor. Use no canal Discord onde esta a mensagem:

```text
!contentsource set labelrules br <message_id>
!contentsource sync labelrules br
!contentsource list
```

Quando a mensagem-fonte for editada no Discord, o bot atualiza o snapshot no SQLite. WhatsApp recebe a versao limpa da mensagem; Discord recebe a versao original com mencoes/canais.

Para textos que usam nomes como `@Founder`, `@Moderator` ou `#guide-rules`, cadastre aliases uma vez:

```text
!alias set role Founder | <id_do_cargo_founder>
!alias set role Moderator | <id_do_cargo_moderator>
!alias set channel guide-rules | <id_do_canal>
!alias list
```

No Discord, o bot transforma esses aliases em mencoes reais. No WhatsApp, o texto continua limpo.

## Scripts Principais

- `npm run dev`: inicia o bot em modo watch.
- `npm run build`: compila TypeScript para `dist/`.
- `npm run start`: executa `dist/index.js`.
- `npm run typecheck`: valida tipos sem gerar build.
- `npm run db:generate`: gera migrations Drizzle.
- `npm run db:migrate`: aplica migrations pendentes.

## Rodando no Termux (Android)

Alem do PC, o bot tambem pode rodar direto de um celular Android via Termux -- util para manter o bot online sem deixar o computador ligado. E um caminho adicional ao "Como Rodar" acima, nao um substituto:

```bash
bash scripts/termux-setup.sh
nano .env
bash scripts/termux-start.sh
```

Guia completo, incluindo como manter o bot online 24/7 e troubleshooting, em [docs/termux.md](docs/termux.md).

## Documentacao

- [Arquitetura](docs/architecture.md)
- [Guia para agentes e mantenedores](CLAUDE.md)
- [Rodando no Termux (Android)](docs/termux.md)
- [Changelog](docs/changelog.md)

Arquivos historicos, relatorios, propostas, builds gerados e referencias externas ficam organizados em `archive/`.
