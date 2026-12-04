#!/usr/bin/env bash
set -euo pipefail

RUN_DIR="$(cd "$(dirname "$0")/.." && pwd)/.run"
PID_FILE="$RUN_DIR/server.pid"
META_FILE="$RUN_DIR/meta.env"

if [[ ! -f "$PID_FILE" ]]; then
  echo "cleanup: no pid file; nothing to stop"
  exit 0
fi

pid="$(cat "$PID_FILE")"
if kill -0 "$pid" 2>/dev/null; then
  kill "$pid" 2>/dev/null || true
  for _ in $(seq 1 20); do
    if ! kill -0 "$pid" 2>/dev/null; then
      break
    fi
    sleep 0.1
  done
  if kill -0 "$pid" 2>/dev/null; then
    kill -9 "$pid" 2>/dev/null || true
  fi
  echo "cleanup: stopped pid=$pid"
else
  echo "cleanup: pid $pid already gone"
fi

rm -f "$PID_FILE" "$META_FILE"
echo "cleanup: removed run metadata; artifacts/ kept"
