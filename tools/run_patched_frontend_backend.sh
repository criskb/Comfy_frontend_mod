#!/usr/bin/env bash

set -euo pipefail

COMFY_ROOT="/Applications/ComfyUI.app/Contents/Resources/ComfyUI"
PYTHON_BIN="/Users/crisbjorndal/ComfyUI/.venv/bin/python"
FRONTEND_ROOT="/Users/crisbjorndal/ComfyUI_frontend/dist"
USER_ROOT="/Users/crisbjorndal/ComfyUI"
EXTRA_MODELS_CONFIG="/Users/crisbjorndal/Library/Application Support/ComfyUI/extra_models_config.yaml"
PORT="${1:-8000}"

if ! [ -d "$FRONTEND_ROOT" ]; then
  echo "Missing patched frontend dist at: $FRONTEND_ROOT" >&2
  exit 1
fi

if lsof -iTCP:"$PORT" -sTCP:LISTEN -n -P >/dev/null 2>&1; then
  echo "Port $PORT is busy. Stop the existing ComfyUI backend first." >&2
  exit 1
fi

exec "$PYTHON_BIN" "$COMFY_ROOT/main.py" \
  --user-directory "$USER_ROOT/user" \
  --input-directory "$USER_ROOT/input" \
  --output-directory "$USER_ROOT/output" \
  --front-end-root "$FRONTEND_ROOT" \
  --base-directory "$USER_ROOT" \
  --database-url "sqlite:///$USER_ROOT/user/comfyui.db" \
  --extra-model-paths-config "$EXTRA_MODELS_CONFIG" \
  --log-stdout \
  --listen 127.0.0.1 \
  --port "$PORT" \
  --enable-manager
