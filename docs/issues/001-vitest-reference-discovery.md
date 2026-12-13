# 001 - Vitest Descobre Testes da Pasta Reference

## Problema

`npm.cmd run test:run` falhava porque o Vitest encontrava arquivos de teste Jest dentro da referencia externa local.

## Como Foi Identificado

Durante a reorganizacao, o comando `npm.cmd run test:run` executou e falhou em suites sob a pasta de referencia externa do Baileys, com erros como `describe is not defined` e ausencia de `@jest/globals`.

## Status Atual

Resolvido em 2026-06-03.

## Resolucao Aplicada

Adicionada configuracao em `vitest.config.ts` excluindo `reference/**`, `archive/**`, `dist/**`, `coverage/**` e `node_modules/**`.

Em 2026-06-05, a referencia externa local foi movida para `archive/external-reference/reference/`, fora do fluxo principal do projeto.

Como o projeto ainda nao possui testes proprios, `passWithNoTests` foi ativado para que `npm.cmd run test:run` valide a configuracao sem falhar por ausencia de arquivos de teste.
