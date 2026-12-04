#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
APP_DIR="$ROOT/app"
RUN_DIR="$(cd "$(dirname "$0")/.." && pwd)/.run"
PORT="${VERIFY_PORT:-8891}"
PID_FILE="$RUN_DIR/server.pid"
META_FILE="$RUN_DIR/meta.env"

mkdir -p "$RUN_DIR"

if [[ -f "$PID_FILE" ]]; then
  old_pid="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [[ -n "${old_pid}" ]] && kill -0 "$old_pid" 2>/dev/null; then
    echo "verification server already running pid=$old_pid port=$PORT" >&2
    echo "url=http://127.0.0.1:${PORT}/index.html"
    exit 0
  fi
  rm -f "$PID_FILE" "$META_FILE"
fi

if ! [[ -f "$APP_DIR/index.html" ]]; then
  echo "missing $APP_DIR/index.html" >&2
  exit 1
fi

if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "port $PORT already in use by another process; set VERIFY_PORT to a free port" >&2
  exit 1
fi

# Keep this process in a long-lived shell (agent: block_until_ms 0).
# Short-lived parent shells may reap background children on exit.
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$APP_DIR" \
  >"$RUN_DIR/server.log" 2>&1 &
pid=$!
echo "$pid" >"$PID_FILE"
cat >"$META_FILE" <<EOF
VERIFY_PORT=$PORT
VERIFY_URL=http://127.0.0.1:${PORT}/index.html
VERIFY_PID=$pid
VERIFY_RUN_ID=${VERIFY_RUN_ID:-manual}
EOF

for _ in $(seq 1 40); do
  if curl -fsS "http://127.0.0.1:${PORT}/index.html" | grep -q "Đặt trước thiết bị"; then
    echo "ready pid=$pid port=$PORT"
    echo "url=http://127.0.0.1:${PORT}/index.html"
    exit 0
  fi
  sleep 0.1
done

kill "$pid" 2>/dev/null || true
rm -f "$PID_FILE" "$META_FILE"
echo "server failed to become ready on port $PORT" >&2
exit 1
