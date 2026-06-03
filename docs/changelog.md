# Changelog

## 2026-06-03

- Implementada integracao opcao C: Spectro Bot presente em WhatsApp e Discord, compartilhando Router, comandos, SQLite e `content/index.ts`.
- Adicionado `DiscordClient` com `discord.js`, comandos prefixados, filtro por guild/canais e permissoes por user IDs/role IDs.
- Criada tabela multi-canal `channels` com migration `0005_famous_leper_queen.sql`, copiando registros legados de `groups`.
- Criado `channelSettings.ts` para centralizar ativacao, idioma e welcome por canal.
- Criado `Broadcaster` para schedulers enviarem releases e promos a canais ativos de WhatsApp e Discord.
- Adicionados aliases `channel` e `channelid` para uso no Discord.
- Implementado `WA_CLIENT=mock` para rodar sem conexao WhatsApp real.
- `RUZ_GROUP_ID` deixou de ser obrigatorio; autorizacao atual usa `channels`.
- Atualizados `.env.example`, `CLAUDE.md`, README, arquitetura e ADRs para o estado multi-canal atual.
- Atualizadas patch releases dev: eslint, typescript-eslint, tsx e vitest.
- Extraidos os contratos de comandos para `src/core/commands.ts`, reduzindo acoplamento entre handlers e Router.
- Criado `src/modules/registerCommands.ts` para centralizar o registro de comandos fora do entrypoint.
- Refatorado `src/core/router.ts` para aceitar `IncomingCommand` normalizado via `handleCommand()`, mantendo compatibilidade com o fluxo WhatsApp atual.
- Ajustado `src/core/logger.ts` para usar `src/config/env.ts` em vez de ler `process.env` diretamente.
- Adicionado `vitest.config.ts` para excluir pastas locais/de referencia e permitir execucao limpa mesmo sem testes proprios ainda.
- Atualizado `!rules` (EN/ES/BR) com texto oficial completo do Discord (#guide-rules), sem redirecionamento ao Discord.
- Atualizado `!labelrules` (EN/ES/BR) com as 12 regras oficiais completas do contrato (generos, direitos, requisitos tecnicos, tabela de custos DistroKid/SoundOn, split mechanics, prazos, marketing, samples, atividade, pagamentos, Content ID/Whitelist).
- Atualizado `!roles` (EN/ES/BR) com nomes reais dos cargos do Discord: @Hitmarker, @Eternal Artist, @Legendary Artist, @Mythic Artist, @Ascended Artist, @Heroic Artist, @Epic Artist, @Rare Artist, @Uncommon Artist, @Common Artist, @Head Ops, @Head A&R, @A&R, @PRO Editor, @Promo Editor, @Exclusive Fan.
- Atualizado `!levels` (EN/ES/BR) com nomes completos dos cargos de prestigio (@Apprentice Member ... @Eternal Member) e comandos `!rank` e `!leaderboard`.
- Removidos todos os emojis de todas as mensagens do bot.
- Substituidos em dash, bullets, setas e en dash por caracteres simples ASCII.
- Corrigida descricao do @Hitmarker para "ao menos 1 musica viral no mes" (EN/ES/BR) apos feedback do Raul em teste real.
- Realizada analise tecnica completa do projeto; 8 problemas documentados em `docs/sessao-03-06-2026.md`.

## 2026-06-01

- Reorganizada a documentacao principal do projeto.
- Criados `README.md`, `CLAUDE.md`, `docs/architecture.md`, ADRs e registros de issues.
- Movidos briefings e handoffs historicos para `archive/project-history/`.
- Renomeado `src/modules/groups/commands/grupo.ts` para `group.ts`, sem alterar comportamento do comando.

## 2026-05-31

- Adicionado sistema de boas-vindas por grupo com `welcome_enabled`.
- Adicionados comandos de releases, ranking, artistas, levels e roles.
- Adicionado scheduler diario para notificacao de releases.
- Adicionado scheduler diario de divulgacao automatica de links.
- Adicionado seed inicial de releases e artistas.
- Ajustado fluxo de ranking quando releases sao removidos.
- Centralizadas respostas de feedback em `src/content/index.ts`.

## 2026-05-30

- Corrigida resolucao LID para telefone no Baileys 7 via `signalRepository.lidMapping`.
- Removidos logs temporarios de diagnostico.
- Mantido log operacional de execucao de comandos.

## 2026-05-28

- Planejado o escopo inicial do Spectro Bot.
- Definida stack com Node.js, TypeScript, Baileys, SQLite, Drizzle, pino e Vitest.
- Criada base de seguranca com `.gitignore` para `.env`, `auth/`, `data/`, logs e material de referencia.
