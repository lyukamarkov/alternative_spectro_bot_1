# 002 - Contratos de Ambiente Desalinhados

## Problema

Algumas variaveis eram validadas em `src/config/env.ts`, mas nao dirigiam o comportamento atual do entrypoint.

## Como Foi Identificado

`WA_CLIENT` aceitava `baileys` e `mock`, mas `src/index.ts` instanciava `BaileysClient` diretamente. `RUZ_GROUP_ID` era obrigatorio no env, mas a autorizacao de conversas ja acontecia via banco.

## Status Atual

Resolvido em 2026-06-03.

## Resolucao

- `WA_CLIENT=mock` agora usa `src/core/mockWaClient.ts` e nao abre conexao real com WhatsApp.
- `RUZ_GROUP_ID` deixou de ser obrigatorio em `src/config/env.ts`.
- `.env.example` foi atualizado para incluir Discord, `NODE_ENV`, `PROMO_HOUR` e `RELEASE_NOTIFY_HOUR`.
- A configuracao ativa de conversas/canais fica em `channels`, via `src/core/channelSettings.ts`.
