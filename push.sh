#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR"
DIST_DIR="$FRONTEND_DIR/dist"

REMOTE_USER="${REMOTE_USER:-root}"
REMOTE_HOST="${REMOTE_HOST:-107.175.219.80}"
REMOTE_DIR="${REMOTE_DIR:-/var/www}"
REMOTE="$REMOTE_USER@$REMOTE_HOST"

# WARNING: password is stored in plain text in this script.
SSHPASS_PASSWORD="lPm15MgbY1gR2Lu05B"

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm not found. Install pnpm first." >&2
  exit 1
fi

if ! command -v sshpass >/dev/null 2>&1; then
  echo "sshpass not found. Install sshpass first (e.g. 'brew install hudochenkov/sshpass/sshpass')." >&2
  exit 1
fi

cd "$FRONTEND_DIR"

echo "[1/2] Building frontend..."
pnpm build

if [ ! -d "$DIST_DIR" ]; then
  echo "dist directory not found after build." >&2
  exit 1
fi

echo "[2/2] Uploading to $REMOTE:$REMOTE_DIR (clean sync)..."
SSHPASS="${SSHPASS_PASSWORD}" \
sshpass -e rsync -az --delete \
  -e "ssh -o StrictHostKeyChecking=no" \
  "$DIST_DIR/" "$REMOTE:$REMOTE_DIR/"

echo "Done."
