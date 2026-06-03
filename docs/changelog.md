# Changelog

## 2026-06-03

- Atualizado `!rules` (EN/ES/BR) com texto oficial completo do Discord (#guide-rules), sem redirecionamento ao Discord.
- Atualizado `!labelrules` (EN/ES/BR) com as 12 regras oficiais completas do contrato (generos, direitos, requisitos tecnicos, tabela de custos DistroKid/SoundOn, split mechanics, prazos, marketing, samples, atividade, pagamentos, Content ID/Whitelist).
- Atualizado `!roles` (EN/ES/BR) com nomes reais dos cargos do Discord: @Hitmarker, @Eternal Artist, @Legendary Artist, @Mythic Artist, @Ascended Artist, @Heroic Artist, @Epic Artist, @Rare Artist, @Uncommon Artist, @Common Artist, @Head Ops, @Head A&R, @A&R, @PRO Editor, @Promo Editor, @Exclusive Fan.
- Atualizado `!levels` (EN/ES/BR) com nomes completos dos cargos de prestigio (@Apprentice Member ... @Eternal Member) e comandos /rank e /leaderboard.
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
