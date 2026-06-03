# 002 - Persistencia com SQLite e Drizzle

## Contexto

O bot precisa armazenar grupos habilitados, idioma por grupo, releases, artistas e itens de promocao. O volume esperado e baixo, mas o historico de schema precisa ser controlado.

## Decisao

Usar SQLite local com `better-sqlite3`, Drizzle ORM e migrations versionadas em `migrations/`.

## Alternativas Consideradas

- JSON local.
- PostgreSQL.
- Banco em memoria.

## Consequencias

- O bot roda bem em desenvolvimento Windows e em VPS sem servidor de banco separado.
- Backups sao simples porque o estado principal fica em `data/spectro.db`.
- Concorrencia pesada nao e o objetivo dessa escolha.
- Toda mudanca de schema deve gerar migration nova, sem editar migrations antigas.
