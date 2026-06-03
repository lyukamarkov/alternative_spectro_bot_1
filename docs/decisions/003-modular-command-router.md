# 003 - Router Central com Modulos por Dominio

## Contexto

O bot tem comandos publicos, comandos administrativos, eventos de grupo e jobs. Sem uma divisao clara, o entrypoint e os handlers virariam uma lista dificil de manter.

## Decisao

Manter um `Router` central que aplica filtros comuns e despacha para handlers em `src/modules/<dominio>/commands`.

## Alternativas Consideradas

- Cada modulo ouvir mensagens diretamente.
- Um arquivo unico com todos os comandos.
- Middleware framework externo.

## Consequencias

- Regras comuns de grupo, permissao, prefixo e rate limit ficam em um lugar.
- Novos comandos seguem um caminho previsivel: handler no modulo e registro no entrypoint.
- O entrypoint ainda precisa registrar comandos manualmente.
- Aliases precisam ser registrados explicitamente, senao comentarios e documentacao ficam divergentes.
