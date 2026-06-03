# 001 - Vitest Descobre Testes da Pasta Reference

## Problema

`npm.cmd run test:run` falha porque o Vitest encontra arquivos de teste Jest dentro de `reference/baileys-source`.

## Como Foi Identificado

Durante a reorganizacao, o comando `npm.cmd run test:run` executou e falhou em suites sob `reference/baileys-source/src/__tests__/`, com erros como `describe is not defined` e ausencia de `@jest/globals`.

## Status Atual

Resolvido em 2026-06-03.

## Resolucao Aplicada

Adicionada configuracao em `vitest.config.ts` excluindo `reference/**`, `archive/**`, `dist/**`, `coverage/**` e `node_modules/**`.

Como o projeto ainda nao possui testes proprios, `passWithNoTests` foi ativado para que `npm.cmd run test:run` valide a configuracao sem falhar por ausencia de arquivos de teste.
