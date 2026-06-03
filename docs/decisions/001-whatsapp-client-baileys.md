# 001 - Cliente WhatsApp via Baileys

## Contexto

O bot precisa conectar ao WhatsApp, receber mensagens de grupo, enviar respostas e lidar com eventos de participantes. A conexao tambem precisa suportar o comportamento recente do Baileys 7, em que participantes de grupo podem chegar como JIDs `@lid`.

## Decisao

Usar Baileys como cliente WhatsApp real, encapsulado em `src/core/baileys/baileysClient.ts` atras da interface `WaClient`.

## Alternativas Consideradas

- Usar diretamente o socket Baileys nos comandos.
- Usar outra biblioteca de WhatsApp.
- Construir primeiro um cliente mock completo.

## Consequencias

- O resto do projeto depende de `WaClient`, nao da API interna do Baileys.
- Mudancas futuras do Baileys tendem a ficar concentradas no adapter.
- O projeto precisa proteger `auth/`, pois essa pasta contem a sessao do WhatsApp.
- Resolucao `@lid` para telefone e uma preocupacao permanente dessa camada.
