# Relatorio Completo de Manutencao - Spectro Bot

Data: 2026-06-05  
Projeto: Spectro Bot - Ruz Records  
Escopo: organizacao do projeto, arquitetura multi-canal, conteudo dinamico, mencoes Discord, ajustes de releases e validacoes.

> Nota de seguranca: este relatorio evita expor tokens, telefones, JIDs, IDs privados completos e dados sensiveis. Quando necessario, IDs de Discord sao descritos pelo uso funcional, nao pelo valor integral.

## 1. Resumo Executivo

Foi feita uma rodada ampla de organizacao e endurecimento tecnico do Spectro Bot. O projeto foi deixado mais modular, mais testavel e mais preparado para operar em WhatsApp e Discord sem misturar detalhes especificos de uma plataforma na outra.

Os principais resultados foram:

- Criacao de uma camada dinamica para que mensagens oficiais do Discord possam alimentar comandos do bot.
- Separacao entre texto limpo para WhatsApp e texto original/formatado para Discord.
- Criacao de aliases de mencao para transformar nomes humanos como `@Founder`, `@Moderator` e `#guide-rules` em mencoes reais apenas no Discord.
- Correcao do caso em que `@Moderator` aparecia como `cargo desconhecido`.
- Validacao real de IDs de usuario, cargo e canal antes de salvar novos aliases.
- Melhoria do fluxo de releases, timezone, filas de envio e broadcast.
- Padronizacao de lint, formatacao, testes e build.

## 2. Situacao Inicial

O bot ja funcionava com WhatsApp e Discord, mas existiam alguns pontos de risco:

- Respostas de menu eram compartilhadas entre WhatsApp e Discord.
- O Discord precisava de mencoes reais com IDs, como usuarios, cargos e canais.
- O WhatsApp nao deveria receber sintaxe interna do Discord.
- Conteudos oficiais, como regras e hierarquia, precisavam ser atualizados sem copiar manualmente texto entre Discord e bot.
- Havia risco de salvar aliases com IDs errados, gerando mencoes quebradas no Discord.
- Alguns scripts e contratos ainda precisavam ser mais consistentes para manutencao futura.

## 3. Organizacao e Limpeza do Projeto

Foram adicionadas e ajustadas configuracoes para manter o projeto mais previsivel:

- Criado `eslint.config.js` com configuracao flat atual.
- Criado `.prettierrc.json` para padronizar formatacao.
- Atualizado `package.json` e `package-lock.json` para versao `0.2.0`.
- Ajustados scripts de lint para o padrao atual do projeto.
- Padronizados varios arquivos de `src/` com Prettier.

Arquivos principais envolvidos:

- `package.json`
- `package-lock.json`
- `eslint.config.js`
- `.prettierrc.json`
- `docs/changelog.md`
- `docs/architecture.md`
- `CLAUDE.md`
- `README.md`

## 4. Melhorias de Configuracao e Ambiente

O arquivo `src/config/env.ts` foi refatorado para ficar mais testavel e menos rigido.

Alteracoes principais:

- Criada funcao `parseEnv()`.
- Permitido `WA_CLIENT=mock` sem exigir `BOT_PHONE`.
- Validados ranges de jitter e janela de presenca.
- Mantida validacao forte para configuracoes necessarias em runtime real.

Beneficio:

- O bot pode ser iniciado em modo mock para testes sem depender de conexao real do WhatsApp.
- Erros de configuracao ficam mais claros e mais cedo no ciclo de execucao.

Testes adicionados:

- `src/config/env.test.ts`

## 5. Centralizacao de Data, Hora e Timezone

Foi criado `src/core/time.ts` para centralizar regras de data/hora.

Alteracoes principais:

- Comandos e schedulers passaram a usar timezone configurado.
- `!releases` deixou de depender de data UTC direta.
- `releaseNotifier` passou a considerar releases pendentes com `date <= hoje`.
- Janelas horarias passaram a ser calculadas por helper compartilhado.

Beneficio:

- Menos divergencia entre comandos manuais e tarefas automaticas.
- Comportamento mais previsivel para o fuso configurado do bot.

Testes adicionados:

- `src/core/time.test.ts`

## 6. Contrato Assincrono de Envio e Broadcast

O fluxo de envio foi ajustado para retornar sucesso ou falha logica.

Alteracoes principais:

- `WaClient`, `MockWaClient` e `DiscordClient` passaram a retornar `Promise<boolean>` em envios.
- `Broadcaster` passou a contar apenas entregas aceitas.
- `OutboundQueue` passou a respeitar `RATE_LIMIT_OUTBOUND_PER_MIN`.
- Envios automaticos fora da janela configurada podem ser ignorados sem apagar dados importantes.

Beneficio:

- Schedulers conseguem saber se uma mensagem realmente foi aceita para envio.
- O bot evita considerar como entregue uma notificacao bloqueada por rate limit ou janela horaria.

Arquivos principais:

- `src/core/waClient.ts`
- `src/core/mockWaClient.ts`
- `src/core/baileys/baileysClient.ts`
- `src/core/discord/discordClient.ts`
- `src/core/broadcaster.ts`
- `src/core/outbound.ts`

## 7. Correcoes em Releases

Foram corrigidos pontos importantes do modulo de releases.

Alteracoes principais:

- `!releases` passou a usar timezone configurado.
- `releaseNotifier` passou a buscar releases vencidas ou do dia com `date <= hoje`.
- `releaseNotifier` nao remove mais uma release quando nenhum canal aceitou o envio.
- `!delrelease <id>` passou a decrementar corretamente a contagem do artista no ranking.

Beneficio:

- Releases nao sao perdidas por falha temporaria de entrega.
- Ranking de artistas permanece consistente ao remover releases por ID.

Testes adicionados:

- `src/modules/releases/commands/delRelease.test.ts`

## 8. Ponte de Conteudo Discord -> WhatsApp

Foi implementada a base para usar mensagens oficiais do Discord como fonte de conteudo do bot.

Novas tabelas:

- `content_sources`
- `content_items`

Nova migration:

- `migrations/0006_cultured_maggott.sql`

Novos arquivos principais:

- `src/content/keys.ts`
- `src/content/store.ts`
- `src/content/provider.ts`
- `src/content/discordText.ts`
- `src/content/discordSync.ts`

Fluxo criado:

1. O dono registra uma mensagem oficial do Discord como fonte de um comando.
2. O bot salva em `content_sources` qual mensagem e a fonte.
3. `DiscordContentSync` busca a mensagem no Discord.
4. O texto original fica salvo para Discord.
5. Uma versao limpa fica salva para WhatsApp.
6. Os comandos usam `content/provider.ts`.
7. Se nao houver snapshot, o bot usa `src/content/index.ts` como fallback.

Comando criado:

```txt
!contentsource list
!contentsource set <key> <us|es|br> <message_id_or_link>
!contentsource sync [key] [us|es|br]
!contentsource off <key> <us|es|br>
```

Comandos publicos atualizados para usar provider dinamico:

- `about`
- `rules`
- `links`
- `playlist`
- `labelrules`
- `levels`
- `roles`

Beneficio:

- Regras, hierarquia, canais e informacoes oficiais podem ser mantidos no Discord e refletidos no bot.
- WhatsApp recebe texto limpo.
- Discord preserva formatacao e mencoes quando apropriado.

## 9. Sincronizacao por Edicao de Mensagem no Discord

O `DiscordClient` foi expandido para:

- Buscar mensagens por canal e ID.
- Expor `fetchTextMessage()`.
- Ouvir evento de edicao de mensagem.
- Notificar `DiscordContentSync` quando uma mensagem-fonte e editada.

Beneficio:

- Ao atualizar a mensagem oficial no Discord, o snapshot usado pelo bot pode ser atualizado automaticamente.

## 10. Sistema de Aliases de Mencao

Foi criado um sistema para permitir texto humano no menu e mencoes reais no Discord.

Nova tabela:

- `mention_aliases`

Nova migration:

- `migrations/0007_acoustic_shriek.sql`

Novos arquivos principais:

- `src/core/discord/mentionAliases.ts`
- `src/core/discord/mentionAliases.test.ts`
- `src/modules/content/commands/alias.ts`

Comando criado:

```txt
!alias list
!alias preview @Founder #guide-rules
!alias set role Founder | <role_id>
!alias set channel guide-rules | <channel_id>
!alias set user Raul | <user_id>
!alias del <user|role|channel> <name>
```

Fluxo:

1. O texto do menu pode continuar usando nomes humanos como `@Founder`.
2. Antes de enviar no Discord, o bot troca o alias pelo formato real de mencao.
3. Para WhatsApp, essa troca nao acontece.
4. `allowedMentions` permite usuarios e cargos, mas nao libera `@everyone` ou `@here`.

Beneficio:

- Discord ganha mencoes clicaveis.
- WhatsApp nao fica contaminado por IDs ou sintaxe interna do Discord.

## 11. Correcao do Problema `cargo desconhecido`

Durante o teste, o alias `Moderator` foi salvo com um ID que nao correspondia ao cargo correto no servidor.

Sintoma:

- O comando `!roles` mostrava `@cargo desconhecido` na linha do Moderator.

Causa:

- O Discord recebeu uma mencao de cargo com ID invalido ou nao resolvivel naquele servidor.
- O comando `!alias set` aceitava qualquer numero com formato parecido com ID.

Correcao aplicada:

- O registro local do alias `Moderator` foi atualizado no banco `data/spectro.db` para apontar ao cargo correto informado pelo material `guide-rules`.
- O comando `!alias set` agora valida o alvo no Discord antes de salvar:
  - `role` precisa existir como cargo naquele servidor.
  - `channel` precisa existir naquele servidor.
  - `user` precisa ser membro daquele servidor.

Arquivos alterados:

- `src/modules/content/commands/alias.ts`
- `src/core/discord/discordClient.ts`
- `src/modules/registerCommands.ts`
- `src/index.ts`

Resultado esperado:

- IDs errados passam a ser recusados.
- `@Moderator` deve renderizar como mencao real do cargo correto.
- O caso `cargo desconhecido` nao deve se repetir para novos aliases validados.

## 12. Explicacao Sobre o Cargo `Spectro Bot` no Discord

Foi esclarecido que o cargo `Spectro Bot` visto nas permissoes do canal e comportamento normal do Discord.

Explicacao:

- Quando um bot entra no servidor, o Discord cria um cargo gerenciado para a integracao.
- Esse cargo geralmente tem o nome do bot.
- Ele pode aparecer junto com o membro do bot se ambos forem adicionados manualmente ao canal.
- Se o cargo aparece como `Cargo` e nao como `Administrador`, significa que aquele cargo nao tem permissao de administrador.
- Outros bots aparecem como `Administrador` porque seus cargos gerenciados possuem essa permissao.

Conclusao:

- Isso nao foi criado pelo codigo do Spectro Bot.
- Nao e erro do banco do projeto.
- E uma configuracao/representacao normal do Discord.

## 13. Formatacao Discord sem Duplicar Markdown

Foi ajustada a formatacao para evitar que texto ja formatado em Discord Markdown fosse convertido duas vezes.

Beneficio:

- Textos com `**negrito**` nao devem virar formatacao duplicada.
- O mesmo conteudo fica mais estavel entre WhatsApp e Discord.

Arquivo principal:

- `src/core/messageFormat.ts`

Teste relacionado:

- `src/core/messageFormat.test.ts`

## 14. Documentacao Atualizada

Documentos atualizados ou criados:

- `README.md`
- `CLAUDE.md`
- `docs/architecture.md`
- `docs/changelog.md`
- `docs/decisions/006-discord-content-sources.md`

Conteudo documentado:

- Arquitetura atual multi-canal.
- Fluxo de conteudo dinamico.
- Fluxo de aliases de mencao.
- Tabelas novas.
- Comandos novos.
- Estado de validacao do projeto.

## 15. Banco de Dados e Migrations

Schema atualizado em:

- `src/db/schema.ts`

Migrations adicionadas:

- `migrations/0006_cultured_maggott.sql`
- `migrations/0007_acoustic_shriek.sql`

Snapshots/meta atualizados:

- `migrations/meta/0006_snapshot.json`
- `migrations/meta/0007_snapshot.json`
- `migrations/meta/_journal.json`

Tabelas novas:

- `content_sources`
- `content_items`
- `mention_aliases`

Observacao:

- O banco local `data/spectro.db` tambem foi corrigido para o alias `Moderator`.
- O arquivo de banco continua sendo dado local operacional e nao deve ser versionado.

## 16. Testes Adicionados ou Atualizados

Testes incluidos nesta rodada:

- `src/config/env.test.ts`
- `src/core/time.test.ts`
- `src/core/messageFormat.test.ts`
- `src/content/provider.test.ts`
- `src/content/discordText.test.ts`
- `src/core/discord/mentionAliases.test.ts`
- `src/modules/releases/commands/delRelease.test.ts`

Cobertura funcional:

- Parsing e validacao de ambiente.
- Timezone e janelas de horario.
- Provider dinamico com fallback.
- Limpeza de texto Discord para WhatsApp.
- Aliases de mencao.
- Formatacao Discord.
- Remocao de release por ID atualizando ranking.

## 17. Validacoes Executadas

Validacoes executadas com sucesso:

```txt
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:run
npm.cmd run format:check
npm.cmd run build
git diff --check
```

Resultado dos testes:

```txt
8 arquivos de teste passaram
16 testes passaram
```

## 18. Como Testar Manualmente

Depois de reiniciar o bot:

```txt
npm run dev
```

Importante:

- Nao usar `npm run dev]`.
- O colchete final faz o npm procurar um script chamado `dev]`, que nao existe.

Testes sugeridos no Discord:

```txt
!alias list
!alias preview @Founder @Moderator
!roles
!rules
!contentsource list
```

Resultado esperado:

- `@Founder` deve mencionar o cargo/usuario configurado.
- `@Moderator` deve mencionar o cargo correto.
- Canais configurados via alias devem aparecer clicaveis no Discord.
- WhatsApp deve continuar recebendo texto limpo, sem sintaxe de ID do Discord.

## 19. Cuidados Operacionais

- Reiniciar o bot apos alteracoes de codigo.
- Usar IDs copiados diretamente do Discord com modo desenvolvedor ativo.
- Para cargo, copiar o ID do cargo, nao do membro.
- Para canal, copiar o ID do canal.
- Para usuario, copiar o ID do usuario/membro correto.
- Evitar salvar IDs manualmente em arquivos de texto versionados.
- Usar `!alias preview` antes de validar visualmente comandos grandes como `!roles` e `!rules`.

## 20. Proximos Passos Recomendados

1. Receber e cadastrar os novos IDs oficiais de cargos, usuarios e canais.
2. Criar um conjunto inicial completo de aliases para todos os nomes usados nos menus.
3. Testar `!roles`, `!rules`, `!labelrules`, `!levels` e demais comandos no Discord.
4. Registrar fontes oficiais com `!contentsource` para conteudos que devem ser mantidos direto no Discord.
5. Validar no WhatsApp se o texto limpo continua correto.
6. Futuramente, criar um comando de auditoria para listar aliases quebrados ou fontes de conteudo inacessiveis.

## 21. Estado Final da Rodada

O projeto ficou mais organizado, com arquitetura mais clara e com uma ponte real entre Discord e WhatsApp.

O ponto mais importante e que o Discord agora pode ter comportamento especifico de Discord, como mencoes reais e canais clicaveis, sem contaminar o menu do WhatsApp.

Tambem foi corrigido o problema pratico observado no teste:

- `Founder` ja funcionava.
- `Moderator` estava quebrado por ID incorreto.
- O alias local foi corrigido.
- O codigo agora valida IDs antes de salvar novos aliases.

Com isso, a base esta pronta para receber a lista completa de novos IDs e organizar as mencoes oficiais do servidor.
