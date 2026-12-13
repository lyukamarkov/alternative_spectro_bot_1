# Rodando no Termux (Android)

Guia para hospedar e rodar o Spectro Bot direto de um celular Android usando o Termux, sem depender de um computador ligado. Este e um caminho **adicional** -- o fluxo em "Como Rodar Localmente" do `CLAUDE.md` continua valendo normalmente para desenvolvimento no PC.

## Quando usar

- Manter o bot online sem deixar o PC ligado.
- Ter um ambiente de fallback caso o PC fique indisponivel.
- Rodar o bot como instancia unica (celular OU PC -- veja [Sessao unica](#sessao-unica)).

## Pre-requisitos

- **Termux instalado via F-Droid**: https://f-droid.org/packages/com.termux/
  (nao pela Play Store -- a versao da Play Store esta descontinuada e desatualizada).
- Opcional, mas recomendado para manter o bot rodando por muito tempo em segundo plano:
  - **Termux:API** (app + pacote `termux-api`) -- permite `termux-wake-lock`.
  - **Termux:Boot** -- inicia o bot sozinho quando o celular reinicia.
  - Ambos tambem via F-Droid, mesma familia de apps do Termux.

## Passo a passo

### 1. Levar o projeto para o celular

Duas opcoes:

**a) Clonar do GitHub** (recomendado -- mantem o projeto sincronizavel com `git pull`):

```bash
pkg install -y git
git clone https://github.com/ruzrec-arch/spectro-bot.git
cd spectro-bot
```

O repositorio e privado: no clone HTTPS o Termux vai pedir usuario/senha do GitHub -- use um [personal access token](https://github.com/settings/tokens) no lugar da senha.

**b) Transferir manualmente** (zip via Google Drive, cabo USB etc.), caso prefira nao configurar autenticacao Git no celular. Extraia a pasta em `~/spectro-bot`.

Em ambos os casos, `.env`, `auth/` e `data/` nao vem no repositorio (estao no `.gitignore`) -- sao recriados/preenchidos direto no celular.

### 2. Rodar o setup

```bash
cd spectro-bot
bash scripts/termux-setup.sh
```

O script instala os pacotes de sistema necessarios (`nodejs`, `git`, `python`, `clang`, `make`, `pkg-config`), roda `npm install` e recompila o `better-sqlite3` a partir do codigo-fonte se o binario pre-compilado nao carregar -- isso e esperado no Termux, porque o Android usa uma libc diferente (Bionic) da maioria dos binarios pre-compilados para Linux.

### 3. Preencher o `.env`

```bash
nano .env
```

Preencha as mesmas variaveis do fluxo desktop (`BOT_OWNERS`, `BOT_PHONE` etc. -- veja `CLAUDE.md`). Se quiser continuar a mesma sessao do WhatsApp que ja estava rodando no PC, pare o bot no PC primeiro e copie tambem a pasta `auth/` para o celular antes de iniciar (veja o aviso em [Sessao unica](#sessao-unica)).

### 4. Iniciar o bot

```bash
bash scripts/termux-start.sh
```

Esse script roda o bot direto (sem modo watch), reinicia automaticamente se o processo cair, salva log em `logs/termux.log` e segura o wake-lock automaticamente se o `termux-api` estiver instalado.

Se for o primeiro pareamento desse celular, siga o codigo ou QR exibido no terminal, igual ao fluxo desktop.

Atalhos equivalentes via npm: `npm run termux:setup` e `npm run termux:start`.

## Mantendo o bot online 24/7

Por padrao, o Android pode suspender ou encerrar processos em segundo plano para economizar bateria. Para reduzir isso:

1. **Desative a otimizacao de bateria do Termux**: Configuracoes do Android -> Apps -> Termux -> Bateria -> Sem restricoes.
2. **Instale o Termux:API** (app + `pkg install termux-api`) para o `scripts/termux-start.sh` conseguir segurar `termux-wake-lock`, evitando que o Android suspenda a CPU com a tela desligada.
3. **Instale o Termux:Boot** para o bot iniciar sozinho depois do celular reiniciar. Crie `~/.termux/boot/start-spectro-bot.sh`:

   ```bash
   #!/data/data/com.termux/files/usr/bin/bash
   cd ~/spectro-bot && bash scripts/termux-start.sh
   ```

   E de permissao de execucao: `chmod +x ~/.termux/boot/start-spectro-bot.sh`.
4. Mantenha o celular carregando se o bot for ficar online por longos periodos.

## Sessao unica

O `auth/` representa uma sessao conectada do WhatsApp. Duas instancias do bot rodando ao mesmo tempo com a **mesma** pasta `auth/` (uma no PC, outra no celular) vao brigar pelo mesmo socket e causar desconexoes.

- Para **migrar** o bot do PC para o celular: pare o processo no PC, copie `auth/` e `data/` para o celular, rode por la.
- Para rodar nos dois **de forma independente**: apague `auth/` no celular e pareie do zero (isso cria um dispositivo vinculado novo no WhatsApp, dentro do limite de aparelhos conectados) -- mas nesse caso `data/` (releases, ranking, config de canais) fica **separado** entre PC e celular, porque cada um usa seu proprio SQLite local.

## Troubleshooting

**Erro ao carregar/compilar `better-sqlite3`**
Confirme que `clang`, `make`, `python` e `pkg-config` estao instalados (`pkg install -y clang make python pkg-config`) e rode `npm rebuild better-sqlite3 --build-from-source` manualmente.

**Node.js incompativel (aviso de `engines` ou erro de sintaxe)**
`pkg install -y nodejs-lts` e confirme a versao com `node -v` (precisa ser >= 20).

**Bot para sozinho depois de um tempo com a tela apagada**
Otimizacao de bateria do Android. Revise [Mantendo o bot online 24/7](#mantendo-o-bot-online-247).

**`termux-wake-lock: command not found`**
Falta instalar o pacote `termux-api` (`pkg install termux-api`) e o app **Termux:API** via F-Droid -- os dois sao necessarios juntos.

**Sessao do WhatsApp caiu (`logout` / `sessao invalida`)**
Mesmo procedimento do desktop: apague `auth/`, reinicie com `bash scripts/termux-start.sh` e pareie novamente.
