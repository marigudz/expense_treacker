#!/bin/bash
# Трекер расходов — запуск двойным кликом.
# Поднимает dev-сервер на порту 5173 и открывает браузер.
# Если сервер не поднялся — открывает автономную версию expense-tracker.html.
# Окно Terminal нужно оставить открытым; Ctrl+C останавливает сервер.

set -u

cd "$(dirname "$0")" || exit 1

PORT=5173
URL="http://127.0.0.1:$PORT/"
NODE="$HOME/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin/node"
VITE="node_modules/vite/bin/vite.js"
LOG=".dev-server.log"

is_up() {
  curl -s -o /dev/null -m 2 "$URL" 2>/dev/null
}

echo "Трекер расходов"
echo "Папка: $(pwd)"
echo

if is_up; then
  echo "Сервер уже запущен — открываю $URL"
  open "$URL"
  echo "Готово."
  exit 0
fi

if [ ! -x "$NODE" ] || [ ! -f "$VITE" ]; then
  echo "Не нашла Node.js или зависимости проекта."
  echo "Открываю автономную версию (работает без сервера)…"
  open "expense-tracker.html"
  exit 0
fi

echo "Запускаю сервер…"
"$NODE" "$VITE" >"$LOG" 2>&1 &
SERVER_PID=$!

cleanup() {
  echo
  echo "Останавливаю сервер…"
  kill "$SERVER_PID" 2>/dev/null
  exit 0
}
trap cleanup INT TERM

for _ in $(seq 1 60); do
  if is_up; then break; fi
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then break; fi
  sleep 0.5
done

if is_up; then
  open "$URL"
  echo "Готово: $URL"
  echo "Окно не закрывайте, пока пользуетесь трекером."
  echo "Ctrl+C — остановить сервер."
  echo
  wait "$SERVER_PID"
else
  echo "Сервер не поднялся (подробности в $LOG)."
  echo "Открываю автономную версию…"
  open "expense-tracker.html"
fi
