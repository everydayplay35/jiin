#!/usr/bin/env bash
# Copy the freshly-generated data.db from the Python pipeline output
# into the Next.js frontend bundle so it ships with the Vercel deploy.
#
# Run this after every pipeline run, before `git push`.
#
# Usage:
#   bash scripts/sync_frontend_data.sh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT_DIR/output/data.db"
DEST_DIR="$ROOT_DIR/frontend/data"
DEST="$DEST_DIR/data.db"

if [[ ! -f "$SRC" ]]; then
  echo "error: $SRC not found. Run the pipeline first." >&2
  exit 1
fi

mkdir -p "$DEST_DIR"
cp "$SRC" "$DEST"

echo "synced: $SRC -> $DEST ($(du -h "$DEST" | cut -f1))"
