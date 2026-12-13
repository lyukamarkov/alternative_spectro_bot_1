# Changelog

## 2026-06-06

- Ajustadas mensagens operacionais no Discord para usar "chat" em vez de "grupo" em menus, help, ativacao/desativacao, welcome e mensagens de permissao.
- Criado helper `formatOperationalTextForPlatform()` para preservar o texto de WhatsApp e adaptar apenas a apresentacao no Discord.
- Adicionados testes para garantir que `!group` continua sendo o comando literal, enquanto o texto visual no Discord usa "chat".
- Corrigida a mensagem automatica de divulgacao do YouTube para nao prometer bastidores/behind-the-scenes, mantendo apenas lancamentos oficiais, clipes e conteudo da gravadora.

## 2026-06-05

- Criada organizacao de arquivo em `archive/` com `reports/`, `proposals/`, `generated/`, `external-reference/` e `project-history/`.
- Movidos relatorios e documentos historicos de sessao para `archive/reports/`.
- Movida proposta antiga de integracao WhatsApp/Discord para `archive/proposals/`.
- Arquivado build gerado `dist/` em `archive/generated/dist/`.
- Movida referencia externa local para `archive/external-reference/reference/`.
- Atualizados README, CLAUDE e arquitetura para refletir a nova separacao entre documentacao ativa e material arquivado.
- Substituidos exemplos de IDs reais no README por placeholders.

## 2026-06-04

- Organizada a base tecnica com `eslint.config.js` flat config e `.prettierrc.json` local, mantendo lint e formato sob contrato do projeto.
- Sincronizada a versao do pacote para `0.2.0`, alinhada ao runtime do bot.
- Refatorado `src/config/env.ts` para expor `parseEnv()` testavel, permitir `WA_CLIENT=mock` sem `BOT_PHONE` e validar ranges min/max de jitter e presenca.
- Criado `src/core/time.ts` para centralizar data/hora por timezone e janela horaria, evitando divergencia entre comandos e schedulers.
- Atualizado `OutboundQueue` para respeitar `RATE_LIMIT_OUTBOUND_PER_MIN` e retornar `true/false` quando o envio foi aceito ou ignorado.
- Atualizado `WaClient`, `DiscordClient` e `Broadcaster` para contrato assíncrono de broadcast com contagem de entregas aceitas.
- Ajustado `releaseNotifier` para usar timezone configurado, considerar releases pendentes (`date <= hoje`) e manter o registro quando nenhum canal recebe notificacao.
- Corrigido `!delrelease <id>` para decrementar o ranking de artistas, igual ao fluxo de remocao por titulo.
- Ajustado `!releases` para usar `TIMEZONE` em vez de data UTC.
- Adicionados testes para parsing de env, helpers de timezone e remocao de release por ID atualizando ranking.
- Criadas tabelas `content_sources` e `content_items` para conteudo dinamico sincronizado a partir de mensagens oficiais do Discord.
- Criado `content/provider.ts` para comandos publicos usarem snapshot dinamico com fallback em `content/index.ts`.
- Criado `DiscordContentSync` para buscar mensagens-fonte, limpar texto para WhatsApp e atualizar snapshots quando a mensagem do Discord for editada.
- Adicionado comando owner-only `contentsource` para registrar, listar, sincronizar e desativar fontes de conteudo.
- Atualizados `about`, `rules`, `links`, `playlist`, `labelrules`, `levels` e `roles` para usar o provider dinamico.
- Adicionados testes para provider dinamico, normalizacao de texto Discord e formatacao Discord sem duplicar negrito.
- Criada tabela `mention_aliases` e comando owner-only `alias` para transformar nomes como `@Founder` e `#guide-rules` em mencoes reais no Discord sem contaminar o WhatsApp.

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
- Realizada analise tecnica completa do projeto; 8 problemas documentados em `archive/reports/sessao-03-06-2026.md`.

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
