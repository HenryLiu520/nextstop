#!/usr/bin/env bash
# 单独运行演示，不占用桌面端或手机端的端口
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-5175}"
echo "[demo] http://localhost:$PORT/  (目录 $ROOT/product/demo)"
exec python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$ROOT/product/demo"
