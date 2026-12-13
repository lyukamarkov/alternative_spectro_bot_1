#!/data/data/com.termux/files/usr/bin/bash
# Setup inicial do Spectro Bot no Termux (Android).
#
# Instala as dependencias de sistema, roda npm install e recompila
# modulos nativos (better-sqlite3) quando o binario pre-compilado
# nao carrega -- comum no Termux porque o Android usa Bionic libc,
# nao a glibc que a maioria dos binarios pre-compilados assume.
#
# Idempotente: pode rodar de novo sem quebrar o que ja foi instalado.
#
# Uso:
#   bash scripts/termux-setup.sh

set -e

echo "== Spectro Bot -- setup Termux =="

echo "-- Atualizando pacotes do Termux..."
pkg update -y && pkg upgrade -y

echo "-- Instalando dependencias de sistema..."
pkg install -y nodejs git python clang make pkg-config

NODE_MAJOR=$(node -e "console.log(process.versions.node.split('.')[0])")
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "!! Node.js detectado e < 20, mas o projeto exige >= 20."
  echo "!! Tentando instalar nodejs-lts..."
  pkg install -y nodejs-lts
fi

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"
echo "-- Projeto em: $PROJECT_DIR"

mkdir -p data auth logs

if [ ! -f .env ]; then
  echo "-- Criando .env a partir de .env.example..."
  cp .env.example .env
  echo "!! Preencha o .env antes de iniciar o bot (nano .env)."
else
  echo "-- .env ja existe, mantendo como esta."
fi

echo "-- Instalando dependencias do projeto (npm install)..."
npm install

echo "-- Verificando better-sqlite3 (modulo nativo)..."
if ! node -e "require('better-sqlite3')" 2>/dev/null; then
  echo "!! better-sqlite3 nao carregou com o binario pre-compilado."
  echo "!! Recompilando a partir do codigo-fonte (normal no Termux)..."
  npm rebuild better-sqlite3 --build-from-source
fi

echo ""
echo "== Setup concluido =="
echo "Proximo passo: edite o .env (nano .env) e rode:"
echo "  bash scripts/termux-start.sh"
