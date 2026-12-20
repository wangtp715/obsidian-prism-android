#!/data/user/0/com.agy/files/usr/bin/bash
# Obsidian Prism Mobile — Local Live Plugin Server (127.0.0.1:18420)
# Serves src/ with CORS & no-cache so AGY WebView can hot-reload CSS/JS in <0.2s!

set -euo pipefail

export PREFIX="/data/user/0/com.agy/files/usr"
export PATH="$PREFIX/bin:/data/user/0/com.agy/files/runtime/bin:$PATH"
export HOME="/data/user/0/com.agy/files"

PORT="${PRISM_LIVE_PORT:-18420}"
SRC_DIR="${PRISM_LIVE_DIR:-$HOME/.gemini/antigravity-app/scratch/obsidian-prism-android/src}"
STATE_DIR="$HOME/.gemini/prism-updater"
PID_FILE="$STATE_DIR/prism-live.pid"
LOG_FILE="$STATE_DIR/prism-live.log"

mkdir -p "$STATE_DIR"

is_running() {
  if [ -f "$PID_FILE" ]; then
    local pid
    pid=$(cat "$PID_FILE" 2>/dev/null || true)
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      return 0
    fi
  fi
  return 1
}

cmd="${1:-start}"
case "$cmd" in
  start)
    if is_running; then
      echo "✅ prism-live 已在运行 (PID $(cat "$PID_FILE"), http://127.0.0.1:${PORT})"
      exit 0
    fi
    if ! command -v python3 >/dev/null 2>&1; then
      echo "错误: 未安装 python3，请先运行 pkg install python" >&2
      exit 1
    fi
    if [ ! -d "$SRC_DIR" ]; then
      echo "错误: 插件源码目录不存在: $SRC_DIR" >&2
      exit 1
    fi
    nohup python3 - "$SRC_DIR" "$PORT" >"$LOG_FILE" 2>&1 </dev/null <<'PY' &
import sys, os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

src_dir = sys.argv[1]
port = int(sys.argv[2])
os.chdir(src_dir)

class CorsNoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        super().end_headers()
    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()
    def log_message(self, fmt, *args):
        pass

ThreadingHTTPServer(("127.0.0.1", port), CorsNoCacheHandler).serve_forever()
PY
    echo $! > "$PID_FILE"
    sleep 0.5
    if is_running; then
      echo "✅ prism-live 已启动: http://127.0.0.1:${PORT} -> ${SRC_DIR}"
    else
      echo "❌ prism-live 启动失败，日志如下:" >&2
      cat "$LOG_FILE" >&2 || true
      exit 1
    fi
    ;;
  stop)
    if is_running; then
      kill "$(cat "$PID_FILE")" 2>/dev/null || true
      rm -f "$PID_FILE"
      echo "✅ prism-live 已停止"
    else
      rm -f "$PID_FILE"
      echo "prism-live 当前未运行"
    fi
    ;;
  status)
    if is_running; then
      echo "✅ prism-live 运行中 (PID $(cat "$PID_FILE"), http://127.0.0.1:${PORT})"
    else
      echo "⚪ prism-live 未运行"
    fi
    ;;
  *)
    echo "用法: prism-live [start|stop|status]" >&2
    exit 1
    ;;
esac
