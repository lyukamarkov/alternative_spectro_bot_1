# 006 - Discord como Fonte de Conteudo Dinamico

## Contexto

O bot precisa responder WhatsApp e Discord com o mesmo comando, mas alguns textos oficiais vivem no Discord e podem conter mencoes, cargos e canais especificos da plataforma.

## Decisao

Manter um unico SQLite compartilhado e adicionar uma camada de conteudo dinamico:

- `content_sources` guarda qual mensagem do Discord e fonte oficial para uma chave/idioma.
- `content_items` guarda o snapshot consumido pelos comandos.
- `discord_text` preserva a mensagem original para respostas no Discord.
- `text` guarda uma versao limpa para WhatsApp.
- `src/content/provider.ts` escolhe snapshot dinamico ou fallback estatico.

## Consequencias

- WhatsApp nao precisa conhecer IDs internos do Discord.
- Discord pode manter mencoes e canais na resposta.
- Editar a mensagem oficial no Discord atualiza o snapshot automaticamente.
- O conteudo estatico atual continua sendo fallback seguro quando uma fonte ainda nao foi configurada.
