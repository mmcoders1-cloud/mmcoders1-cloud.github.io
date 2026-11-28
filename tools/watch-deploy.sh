#!/usr/bin/env bash
# watch-deploy.sh - upload the site automatically after every save.
#
# Run it in a terminal:      bash tools/watch-deploy.sh
# Or install it as a user service: see tools/README.md

set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
LOG="${HOME}/.mmcoders-deploy.log"

command -v inotifywait >/dev/null 2>&1 || {
  echo "inotifywait not found. Install it once with:" >&2
  echo "  sudo apt install inotify-tools" >&2
  exit 1
}

[ -f "$ROOT/tools/deploy.sh" ] || { echo "deploy.sh not found next to this script" >&2; exit 1; }

touch "$LOG"
echo "watching $ROOT"
echo "log:    $LOG"
echo "stop:   Ctrl+C"
echo

while inotifywait -r -q \
    -e close_write -e create -e delete -e move \
    --exclude '(^|/)(\.git|tools|node_modules)/|/\.deploy\.env$|\.tmp$|\.swp$|\.DS_Store$' \
    "$ROOT" >/dev/null 2>&1; do

  # debounce: editors often write many files at once
  sleep 2

  printf '\n--- %s ---\n' "$(date '+%Y-%m-%d %H:%M:%S')" >>"$LOG"
  if bash "$ROOT/tools/deploy.sh" >>"$LOG" 2>&1; then
    echo "[$(date '+%H:%M:%S')] deployed"
  else
    echo "[$(date '+%H:%M:%S')] deploy failed - see $LOG" >&2
  fi
done
