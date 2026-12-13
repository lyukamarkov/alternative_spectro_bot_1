# Arquivo do Projeto

Esta pasta guarda material que nao faz parte do fluxo principal de desenvolvimento, mas que tambem nao deve ser apagado.

## Estrutura

```text
archive/
|-- project-history/       Briefings, handoffs e devlogs historicos.
|-- reports/               Relatorios completos, sessoes de manutencao e documentos academicos.
|-- proposals/             Propostas e textos de planejamento ja consolidados.
|-- generated/             Artefatos gerados, como builds antigos.
`-- external-reference/    Codigo externo usado apenas como consulta local.
```

## Politica

- Nada aqui deve ser importado pelo codigo do bot.
- Nada aqui deve entrar nos testes automatizados.
- Materiais com dados reais devem permanecer privados.
- Se um arquivo voltar a ser operacional, mova-o para a pasta ativa adequada e atualize a documentacao.

## Itens Arquivados em 2026-06-05

- `reports/projeto-extensao-relatorio.md`
- `reports/sessao-03-06-2026.md`
- `reports/relatorio-manutencao-2026-06-05.md`
- `proposals/proposta-integracao-whatsapp-discord.txt`
- `generated/dist/`
- `external-reference/reference/`

## Observacoes

- `generated/dist/` e `external-reference/reference/` continuam ignorados pelo Git por serem artefato de build e referencia externa.
- Para recriar `dist/`, rode `npm.cmd run build`.
- Para consultar a referencia externa, use leitura local somente; nao importe arquivos dela em `src/`.
