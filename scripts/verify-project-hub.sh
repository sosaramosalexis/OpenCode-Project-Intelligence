#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "\${BASH_SOURCE[0]}")/.." && pwd)"
HUB="$ROOT/apps/project-hub"
for tool in git node npm cargo rustc; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "Required tool '$tool' was not found on PATH." >&2
    exit 1
  fi
done
cd "$HUB"
echo "==> Installing frontend dependencies"
npm install
echo "==> Running TypeScript/Vite build and Rust tests"
npm run check
echo "==> Building the native Tauri application"
npm run tauri build
echo "Project Hub verification and native build completed successfully."
