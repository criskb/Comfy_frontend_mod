#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="/Users/crisbjorndal/ComfyUI/custom_nodes/Comfy_frontend_mod"
APP_BUNDLE="/Applications/ComfyUI.app"
BACKEND_SCRIPT="$ROOT_DIR/tools/run_patched_frontend_backend.sh"
PORT="${1:-8000}"
HOST="127.0.0.1"
BACKEND_URL="http://${HOST}:${PORT}"
BACKEND_LOG="/tmp/comfyui-patched-backend-${PORT}.log"

backend_has_patched_frontend() {
  local index_html
  local dialog_asset
  local node_renderers_js
  local dialog_js
  index_html="$(curl -fsS "$BACKEND_URL/" 2>/dev/null || true)"

  if [[ -z "$index_html" ]]; then
    return 1
  fi

  node_renderers_js="$(curl -fsS "$BACKEND_URL/scripts/nodeRenderers.js" 2>/dev/null || true)"

  if ! grep -q 'registerVueNodeRenderer' <<<"$node_renderers_js"; then
    return 1
  fi

  dialog_asset="$(
    grep -o 'assets/dialogService-[^"]*\.js' <<<"$index_html" | head -n 1 || true
  )"

  if [[ -z "$dialog_asset" ]]; then
    return 1
  fi

  dialog_js="$(curl -fsS "$BACKEND_URL/$dialog_asset" 2>/dev/null || true)"

  if ! grep -q 'matchesMkrToggleNode' <<<"$dialog_js"; then
    return 1
  fi
}

if ! [[ -d "$APP_BUNDLE" ]]; then
  echo "ComfyUI desktop app not found at: $APP_BUNDLE" >&2
  exit 1
fi

if pgrep -x "ComfyUI" >/dev/null 2>&1; then
  echo "ComfyUI is already running. Quit it first, then rerun this launcher." >&2
  exit 1
fi

if ! backend_has_patched_frontend; then
  if lsof -iTCP:"$PORT" -sTCP:LISTEN -n -P >/dev/null 2>&1; then
    echo "Port $PORT is busy, but it is not serving the patched frontend bundle." >&2
    echo "Stop that process or choose a different port." >&2
    exit 1
  fi

  nohup "$BACKEND_SCRIPT" "$PORT" >"$BACKEND_LOG" 2>&1 &

  for _ in $(seq 1 30); do
    if backend_has_patched_frontend; then
      break
    fi
    sleep 1
  done
fi

if ! backend_has_patched_frontend; then
  echo "The patched backend did not become ready at $BACKEND_URL." >&2
  echo "Backend log: $BACKEND_LOG" >&2
  exit 1
fi

nohup env \
  DEV_FRONTEND_URL="$BACKEND_URL" \
  USE_EXTERNAL_SERVER=true \
  COMFY_HOST="$HOST" \
  COMFY_PORT="$PORT" \
  open -n -a "$APP_BUNDLE" --args --dev-mode >/dev/null 2>&1 &

echo "Launched ComfyUI desktop in dev-mode against $BACKEND_URL"
echo "Electron logs: $HOME/Library/Logs/ComfyUI"
