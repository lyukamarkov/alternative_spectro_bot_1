# Spectro Bot — Resumo do Projeto

**Para:** Liderança Ruz Records
**Data:** 28 de maio de 2026
**Status:** Em fase de planejamento técnico (pré-implementação)

---

## O que é

**Spectro Bot** é o bot oficial de WhatsApp da gravadora Ruz Records, projetado para operar **exclusivamente** no grupo oficial. Sua função é apoiar a administração, comunicação e engajamento dos membros: divulgar lançamentos, manter regras e links oficiais sempre acessíveis, expor playlist e agenda, e disparar comunicados em horários programados.

Bot **privado**, restrito ao grupo da gravadora — ignora qualquer mensagem fora desse contexto.

---

## Diferencial técnico

A base **não é cópia de template genérico** (Knightbot, etc.). Foi projetada do zero sob medida pra Ruz Records, priorizando quatro pilares:

1. **Confiabilidade** — bot precisa ficar de pé. Reconexão automática, supervisão por PM2.
2. **Segurança** — múltiplas camadas (sessão protegida, validação de entrada, audit log, rate limit, proteção anti-ban).
3. **Manutenibilidade** — código modular, comentado, sem amarras. Qualquer dev novo entende rápido.
4. **Escalabilidade** — preparado pra crescer sem refatorações grandes (mais features, mais grupos no futuro, integrações com APIs externas, painel web).

---

## Stack escolhida (e por quê)

- **Node.js + TypeScript estrito** — padrão moderno da indústria, código tipado evita bugs comuns.
- **Baileys** (biblioteca de conexão WhatsApp) — a opção mais madura e mantida hoje. Instalada via npm, atualização controlada.
- **SQLite + Drizzle ORM com migrations versionadas** — banco rápido, robusto, com histórico de mudanças de schema. Suporta crescimento real sem trocar tecnologia.
- **node-cron** — agendamento de mensagens automáticas, fuso `America/Sao_Paulo`.
- **pino** — logs estruturados, rastreabilidade.
- **Vitest** — testes automatizados desde o dia 1.
- **PM2** — gerenciador de processo em produção (auto-restart, monitoramento).

---

## Arquitetura

**Modular por feature.** Cada área do bot (lançamentos, agenda, playlist, regras, etc.) é um módulo auto-contido com seus próprios comandos, jobs agendados, schema de banco e serviços. Adicionar funcionalidade = criar uma pasta nova e registrar. Sem mexer no resto.

**Camada de cliente WhatsApp abstrata** — o bot funciona com dois "modos" de conexão:

- **Modo real** (Baileys) — em produção no VPS.
- **Modo mock** — em desenvolvimento local, sem precisar conectar no WhatsApp. Permite testar lógica e comandos antes de plugar no número real.

Benefício secundário: se um dia a Baileys ficar inviável, basta trocar uma camada — o resto do bot continua funcionando.

**Middleware encadeado** — toda mensagem recebida passa por filtros sequenciais: filtro de grupo → parser → checagem de permissão → rate limit → handler. Falhou em qualquer etapa, para.

**Sistema de permissões em três níveis:**

- **Donos** — controle total, podem gerenciar lista de admins.
- **Admins** — atualizam conteúdo (lançamentos, regras, links, playlist, agenda, comunicados).
- **Usuários comuns** — apenas consultam.

---

## Segurança e privacidade

- Sessão do WhatsApp (chaves criptográficas) protegida com permissões restritas; **nunca** vai pro repositório.
- Números de donos e admins em variável de ambiente, nunca no código-fonte.
- Repositório **privado** no GitHub.
- Validação rigorosa via schema em toda entrada administrativa (tamanho, charset).
- **Rate limit duplo:** entrada (por usuário) e saída (global), com jitter aleatório entre envios.
- **Audit log obrigatório** — toda ação administrativa registrada em tabela própria (quem, quando, qual comando).
- **Feature flags** — capacidade de ligar/desligar funcionalidades sem redeploy.
- **Kill switch** — comando de emergência (só dono) que coloca o bot em modo somente-leitura.
- **Conformidade LGPD:** bot não armazena mensagens comuns dos membros; retenção de logs de 90 dias; JIDs mascarados em logs operacionais; previsão arquitetural de comando "apagar meus dados".

### Anti-ban WhatsApp

WhatsApp pode banir números por uso automatizado mal configurado. Medidas adotadas:

- Número **dedicado e novo** para o bot, **aquecido** por 1-2 semanas com uso humano normal antes de plugar a automação.
- **Jamais** usar número pessoal de qualquer membro da equipe.
- Envios espaçados com intervalo aleatório (não metronômico).
- Simulação de "digitando…" antes de enviar (parece humano).
- Janela horária respeitada: mensagens automáticas só entre 8h e 23h.
- Bot **não responde a mensagens comuns** — só reage a comandos com prefixo definido.
- Versão da Baileys revisada a cada 4-6 semanas.

---

## Roadmap em fases

Cada fase termina **funcionando ponta a ponta** — sem "esqueleto que não roda".

- **Fase -1 — Preparação do ambiente.** Instalação de ferramentas no Windows do desenvolvedor (Node.js, Git, VS Code, Build Tools). Criação do repositório privado `spectro-bot` no GitHub. Configuração de `.gitignore` antes de qualquer arquivo sensível existir.
- **Fase 0 — Bootstrap do projeto.** Estrutura inicial de pastas, dependências instaladas, configurações (TypeScript, ESLint, Prettier).
- **Fase 1 — Conexão WhatsApp.** Baileys conectada via pareamento, reconexão automática, logger ativo.
- **Fase 2 — Roteamento e permissões.** Filtro de grupo, parser de comandos, sistema de permissões. Primeiro comando funcional: menu de ajuda.
- **Fase 3 — Comandos públicos.** Lançamentos, semana, regras, playlist, links, agenda — lendo do banco.
- **Fase 4 — Comandos administrativos.** Updates de conteúdo pelos admins, com audit log ativo.
- **Fase 5 — Agendamento.** Mensagens automáticas em horários programados.
- **Fase 6 — Deploy e hardening.** VPS Linux com PM2, backup criptografado, healthcheck, documentação operacional.

---

## Idioma operacional do bot

Decisão da liderança: **inglês como idioma dominante**.

- Comandos principais em inglês: `!help`, `!releases`, `!week`, `!rules`, `!playlist`, `!links`, `!schedule`.
- Aliases em português permitidos como atalhos discretos (`!ajuda`, `!lancamentos`, `!semana`, `!regras`, `!agenda`), mas a **resposta do bot é sempre em inglês**.
- Menus, mensagens de erro, avisos e textos administrativos: todos em inglês.
- Não haverá sistema de troca de idioma — interface única, inglês.
- Nome do bot mantém-se como **Spectro Bot** (funciona nas duas línguas).

---

## Pontos pendentes de decisão

- **Backup criptografado da sessão WhatsApp** — adiado para depois do MVP estar rodando.
- **Hospedagem do VPS** — provedor e configuração mínima a definir antes da Fase 6.

---

## Próximos passos imediatos

1. Aquisição do chip novo dedicado pelo time, com início do período de aquecimento de 1-2 semanas.
2. Início da Fase -1 (instalações no Windows do desenvolvedor + criação do repositório privado).
