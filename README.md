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

## Scripts Principais

- `npm run dev`: inicia o bot em modo watch.
- `npm run build`: compila TypeScript para `dist/`.
- `npm run start`: executa `dist/index.js`.
- `npm run typecheck`: valida tipos sem gerar build.
- `npm run db:generate`: gera migrations Drizzle.
- `npm run db:migrate`: aplica migrations pendentes.

## Documentacao

- [Arquitetura](docs/architecture.md)
- [Guia para agentes e mantenedores](CLAUDE.md)
- [Changelog](docs/changelog.md)

Arquivos historicos de briefing e handoff ficam em `archive/project-history/`.
