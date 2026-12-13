#!/data/data/com.termux/files/usr/bin/bash
# Inicia o Spectro Bot no Termux com reinicio automatico em caso de crash.
#
# Roda direto via tsx (sem modo watch): no celular nao ha edicao de
# codigo, entao pular o watcher economiza CPU e bateria.
#
# Uso:
#   bash scripts/termux-start.sh

set -o pipefail

# Forca producao por padrao (a menos que ja tenha sido definido no ambiente):
# em modo dev o pino usa pino-pretty via worker thread, que pode perder linhas
# de log ja emitidas quando o processo e encerrado logo apos iniciar --
# exatamente o que acontece a cada reinicio deste loop.
export NODE_ENV="${NODE_ENV:-production}"

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"

mkdir -p logs
LOG_FILE="logs/termux.log"

if command -v termux-wake-lock >/dev/null 2>&1; then
  echo "-- Segurando wake-lock (evita o Android suspender a CPU com a tela apagada)..."
  termux-wake-lock
  trap 'termux-wake-unlock' EXIT
else
  echo "!! termux-wake-lock nao encontrado."
  echo "!! Instale o app Termux:API + 'pkg install termux-api' para o bot resistir melhor a economia de bateria."
fi

echo "== Spectro Bot -- Termux =="
echo "Logs tambem salvos em $LOG_FILE"
echo "Ctrl+C encerra definitivamente."
echo ""

while true; do
  npx tsx src/index.ts 2>&1 | tee -a "$LOG_FILE"
  EXIT_CODE=${PIPESTATUS[0]}
  echo ""
  echo "-- Bot encerrado (codigo $EXIT_CODE). Reiniciando em 5s... (Ctrl+C para parar)"
  sleep 5
done
