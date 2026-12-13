# Relatorio do Spectro Bot para Projeto de Extensao

Nota de atualizacao em 2026-06-03: este relatorio foi escrito antes da
integracao Discord. O estado atual do projeto e multi-canal WhatsApp +
Discord, conforme `docs/architecture.md` e
`docs/decisions/005-whatsapp-discord-option-c.md`.

## Dados de Contexto

**Aluno:** Lucas Marques  
**Curso:** Analise e Desenvolvimento de Sistemas  
**Projeto:** Bot da Ruz Records  
**Organizacao parceira:** Ruz Records  
**Responsavel/parceiro:** Raul Osorio, criador e fundador da Ruz Records  
**Formato da acao:** Remota/online

Este documento descreve o Spectro Bot como uma solucao digital real aplicada a uma necessidade da Ruz Records. O objetivo e apoiar a documentacao de um Projeto de Extensao I, explicando o problema identificado, a solucao proposta, o funcionamento do bot, as tecnologias utilizadas, as evidencias recomendadas e os riscos de privacidade que devem ser observados.

## 1. Identificacao do Bot

O bot analisado se chama **Spectro Bot**. Ele foi desenvolvido para atuar no **WhatsApp**, usando a biblioteca Baileys para conexao com a plataforma.

O projeto pertence ao contexto operacional da **Ruz Records**, uma comunidade privada de artistas e colaboradores. O status atual do bot e **funcional em desenvolvimento/local**, com comandos, banco de dados, controle de permissoes, agendamentos e conexao com WhatsApp implementados. A confirmacao de uso em producao deve ser feita com Lucas e Raul.

## 2. Problema Real que o Bot Resolve

A Ruz Records possui uma comunidade privada com artistas selecionados e colaboradores. Nesse ambiente, informacoes importantes como regras, links oficiais, calendario de lancamentos, playlist, ranking de artistas e orientacoes administrativas podem ficar espalhadas entre conversas, Discord, WhatsApp e canais publicos.

Antes do bot, parte desse processo dependia de respostas manuais, repeticao de mensagens, lembretes enviados pela equipe e organizacao informal. Isso podia gerar perda de tempo, informacoes inconsistentes e dificuldade para novos membros encontrarem rapidamente o que precisam.

O problema afeta principalmente Lucas Marques, Raul Osorio, artistas da comunidade, colaboradores internos e pessoas que precisam acessar informacoes padronizadas sobre a label.

## 3. Objetivo e Utilidade

O Spectro Bot tem como objetivo apoiar a administracao e a comunicacao da comunidade da Ruz Records. Ele centraliza informacoes e automatiza respostas ou avisos que antes dependeriam de acao manual da equipe.

O bot serve para:

- responder duvidas frequentes com comandos padronizados;
- apresentar links oficiais da Ruz Records;
- exibir regras da comunidade e regras da label;
- mostrar playlist oficial;
- organizar calendario de releases;
- manter ranking de artistas;
- enviar mensagens automaticas de divulgacao;
- avisar sobre lancamentos no dia correto;
- apoiar boas-vindas a novos membros;
- reduzir trabalho repetitivo da equipe.

Os usuarios diretos sao Lucas, Raul, administradores da label, artistas selecionados e colaboradores da comunidade privada.

## 4. Funcionalidades

### Funcionalidades Ja Implementadas

O projeto ja possui:

- conexao com WhatsApp via Baileys;
- pareamento por QR code ou codigo numerico;
- validacao de variaveis de ambiente com Zod;
- banco de dados SQLite com Drizzle ORM;
- migrations versionadas;
- roteador central de comandos;
- permissao por dono e administrador;
- limitacao de comandos por usuario;
- fila de envio com intervalo aleatorio entre mensagens;
- simulacao de "digitando..." antes do envio;
- autorizacao de grupos;
- textos em ingles, espanhol e portugues;
- mensagens de boas-vindas;
- calendario de releases;
- ranking de artistas;
- divulgacao automatica diaria;
- notificacao automatica de releases;
- conteudo oficial completo da Ruz Records integrado ao bot (regras da comunidade, 12 regras do contrato, cargos reais do Discord, sistema de niveis com nomes completos).

### Comandos Principais

O bot registra os seguintes comandos:

- `group`
- `groupid`
- `welcome`
- `promo`
- `ping`
- `start`
- `menu`
- `help`
- `about`
- `rules`
- `links`
- `playlist`
- `labelrules`
- `levels`
- `roles`
- `releases`
- `addrelease`
- `delrelease`
- `clearreleases`
- `ranking`
- `addartist`
- `delartist`

O prefixo dos comandos e configuravel por variavel de ambiente.

### Funcionalidades Planejadas ou Incompletas

Alguns pontos ainda aparecem como pendentes ou incompletos:

- configuracao do Vitest para ignorar a pasta `reference/`;
- criacao de testes automatizados especificos do projeto;
- uso real do modo `WA_CLIENT=mock`;
- definicao mais clara do uso de `RUZ_GROUP_ID`;
- confirmacao do ambiente final de producao ou hospedagem;
- coleta formal de feedback de Raul e de artistas/colaboradores;
- correcao do `releaseNotifier` para nao deletar releases antes de garantir envio completo;
- implementacao do `RATE_LIMIT_OUTBOUND_PER_MIN` (declarado no env mas nao usado);
- sincronizacao da versao entre `package.json` e `src/index.ts`;
- geracao dos snapshots de migration faltantes (0002, 0003, 0004).

### Fluxo Simples de Uso

Um membro envia um comando no grupo, por exemplo `<prefix>menu`. O bot recebe a mensagem pelo WhatsApp, verifica se ela veio de um grupo, confere se o grupo esta autorizado, identifica o comando, aplica regras de permissao e, se tudo estiver correto, executa o handler correspondente.

Depois disso, a resposta e enviada pela fila de mensagens, que adiciona cuidados contra envio excessivamente automatizado, como simulacao de digitacao e intervalos aleatorios.

## 5. Tecnologia

### Linguagem e Ambiente

A linguagem principal do projeto e **TypeScript**, executada em **Node.js**.

### Bibliotecas e Ferramentas

O projeto usa:

- Baileys;
- Drizzle ORM;
- better-sqlite3;
- dotenv;
- zod;
- node-cron;
- pino;
- pino-pretty;
- tsx;
- TypeScript;
- Vitest;
- ESLint;
- Prettier.

### Banco de Dados

O banco de dados utilizado e **SQLite**, com schema controlado por Drizzle ORM e migrations versionadas.

As principais tabelas sao:

- `groups`;
- `releases`;
- `artists`;
- `promo_items`.

### APIs Externas

A principal integracao externa e com o **WhatsApp**, por meio da biblioteca Baileys.

### Hospedagem

O codigo indica possibilidade de execucao local e futura execucao em servidor, mas o ambiente definitivo de hospedagem deve ser confirmado com Lucas e Raul.

### Arquivos Principais

- `src/index.ts`: inicializa o bot, registra comandos e inicia schedulers.
- `src/core/router.ts`: processa mensagens e aplica regras de permissao.
- `src/core/baileys/baileysClient.ts`: implementa a conexao WhatsApp.
- `src/core/outbound.ts`: controla a fila de envio de mensagens.
- `src/core/permissions.ts`: centraliza verificacoes de dono e administrador.
- `src/db/schema.ts`: define as tabelas do banco.
- `src/db/index.ts`: abre o banco e aplica migrations.
- `src/content/index.ts`: concentra os textos enviados pelo bot.
- `src/scheduler/releaseNotifier.ts`: agenda notificacoes de releases.
- `src/scheduler/promoSender.ts`: agenda divulgacoes automaticas.
- `.env.example`: documenta os nomes das variaveis de ambiente.
- `README.md`: apresenta o projeto.
- `CLAUDE.md`: guia tecnico para agentes e mantenedores.

### Comandos do Projeto

```powershell
npm install
npm.cmd run dev
npm.cmd run typecheck
npm.cmd run test:run
npm.cmd run db:migrate
```

No PowerShell, `npm.cmd` pode ser necessario quando a politica de execucao bloquear `npm.ps1`.

## 6. Estrutura do Projeto

Arvore resumida:

```text
/
├── src/
│   ├── config/
│   ├── content/
│   ├── core/
│   ├── db/
│   ├── modules/
│   └── scheduler/
├── migrations/
├── scripts/
├── docs/
├── archive/project-history/
├── README.md
├── CLAUDE.md
├── package.json
├── tsconfig.json
├── drizzle.config.ts
└── .env.example
```

As pastas `auth/`, `data/`, `node_modules/` e `reference/` nao devem ser incluidas em compartilhamentos publicos ou ZIPs academicos, pois contem sessao local, banco local, dependencias ou material externo de referencia.

## 7. Evidencias para o Projeto de Extensao

### Prints Recomendados

Bons prints para comprovar o funcionamento:

- terminal iniciando o bot, sem mostrar segredos;
- resposta do comando `<prefix>menu`;
- resposta de `<prefix>links`;
- resposta de `<prefix>rules`;
- resposta de `<prefix>releases`;
- resposta de `<prefix>ranking`;
- estrutura do projeto aberta no editor;
- trecho do README ou da documentacao de arquitetura.

### O Que Ocultar nos Prints

Devem ser ocultados:

- arquivo `.env`;
- pasta `auth/`;
- pasta `data/`;
- JIDs privados;
- telefones;
- tokens;
- chaves de sessao;
- mensagens privadas;
- dados pessoais de artistas.

### Antes e Depois

Antes do bot, informacoes importantes da comunidade dependiam de respostas manuais e podiam ficar dispersas. Depois do bot, a comunidade passa a ter comandos padronizados para acessar regras, links, calendario de lancamentos, playlist, ranking e orientacoes da label.

### Demonstracao Simples para Raul Osorio

Uma demonstracao objetiva pode seguir esta sequencia:

1. Mostrar o bot online no terminal.
2. Executar `<prefix>menu`.
3. Executar `<prefix>links`.
4. Executar `<prefix>releases`.
5. Executar `<prefix>ranking`.
6. Mostrar um comando administrativo, se for seguro.
7. Explicar as mensagens automaticas de release e divulgacao.

### Feedback Ideal de Raul

Perguntas sugeridas:

- O bot reduz tarefas manuais da operacao?
- As informacoes aparecem de forma clara?
- Os comandos atendem as necessidades da Ruz Records?
- O bot ajuda artistas e colaboradores?
- O que ainda falta para uso continuo?

### Feedback de Artistas ou Colaboradores

Para 2 a 5 participantes, seria util perguntar:

- Foi facil encontrar regras e links?
- O comando de releases e util?
- O ranking de artistas ajuda na visualizacao da comunidade?
- As respostas do bot sao claras?
- Que comando novo seria mais util?

## 8. Riscos e Pendencias

### Estado Tecnico

O comando `npm.cmd run typecheck` passa sem erros.

O comando `npm.cmd run test:run` falha atualmente porque o Vitest encontra testes Jest dentro de `reference/baileys-source`. Esse problema ja foi documentado em `docs/issues/001-vitest-reference-discovery.md`.

### Pendencias

- ajustar configuracao de testes;
- criar testes automatizados do proprio projeto;
- confirmar hospedagem final;
- confirmar se o bot esta em producao ou apenas em desenvolvimento funcional;
- revisar documentos historicos antes de qualquer compartilhamento externo;
- definir quais evidencias serao anexadas ao relatorio academico.

### Riscos de Privacidade e Seguranca

Antes de compartilhar o projeto, prints ou ZIPs, e necessario remover ou ocultar:

- `.env`;
- `auth/`;
- `data/`;
- `node_modules/`;
- `reference/`;
- builds gerados;
- arquivos temporarios;
- telefones;
- JIDs;
- mensagens privadas;
- dados pessoais de artistas;
- credenciais e chaves de sessao.

## 9. Texto Pronto para o Relatorio Academico

O projeto identifica uma necessidade real de organizacao e comunicacao dentro da comunidade privada da Ruz Records. Antes da solucao, informacoes como regras, links oficiais, calendario de lancamentos e orientacoes administrativas dependiam de respostas manuais e ficavam dispersas entre diferentes canais. A solucao proposta e o Spectro Bot, um bot de WhatsApp desenvolvido em TypeScript com banco de dados SQLite, capaz de centralizar comandos, padronizar respostas e automatizar lembretes relacionados a operacao da label.

O publico beneficiado inclui a equipe interna da Ruz Records, artistas selecionados e colaboradores da comunidade. O projeto se relaciona diretamente com Analise e Desenvolvimento de Sistemas por envolver levantamento de problema, modelagem de dados, desenvolvimento de software, integracao com plataforma externa, seguranca da informacao e documentacao tecnica. Espera-se como resultado uma ferramenta funcional que reduza trabalho repetitivo e melhore o acesso as informacoes essenciais da Ruz Records.

## 10. Resumo para o Projeto de Extensao

O Spectro Bot e um bot de WhatsApp da Ruz Records usado para organizar informacoes, comandos e comunicacoes da comunidade privada da label. Ele ajuda Lucas Marques e Raul Osorio a reduzir respostas manuais e centralizar regras, links, calendario de lancamentos, ranking de artistas e divulgacoes automaticas.

O projeto usa Node.js, TypeScript, Baileys, SQLite e Drizzle ORM. O bot ja possui comandos funcionais, permissoes, banco de dados, agendamentos e mensagens em multiplos idiomas.

Para evidencia, recomenda-se demonstrar o bot respondendo comandos como menu, links, releases e ranking, sempre ocultando `.env`, sessao WhatsApp, banco local, JIDs e dados pessoais.

O projeto e adequado ao relatorio de Extensao por aplicar desenvolvimento de sistemas a uma necessidade real de comunicacao e organizacao da Ruz Records.
