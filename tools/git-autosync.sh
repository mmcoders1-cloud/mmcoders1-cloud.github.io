#!/usr/bin/env bash
# MM Coders — auto-sync workspace to GitHub (portfolio repo)
# Every change in the workspace is committed and pushed to origin/main
# within ~30 seconds, which triggers a GitHub Pages rebuild automatically.
set -u
REPO_DIR="/home/mammad/Desktop/بیوگرافی"
LOG_DIR="${XDG_STATE_HOME:-$HOME/.local/state}"
LOG_FILE="$LOG_DIR/mmcoders-git-sync.log"
INTERVAL=20
export PATH="$HOME/.local/bin:$PATH"

mkdir -p "$LOG_DIR"
cd "$REPO_DIR" || exit 1

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" >> "$LOG_FILE"; }

log "autosync started (pid $$, interval ${INTERVAL}s)"

while true; do
  sleep "$INTERVAL"
  # skip while a previous sync is still running
  [ -f "$LOG_DIR/mmcoders-git-sync.lock" ] && continue
  if [ -z "$(git status --porcelain 2>/dev/null)" ]; then
    continue
  fi
  touch "$LOG_DIR/mmcoders-git-sync.lock"
  (
    n=$(git status --porcelain | wc -l)
    git pull --rebase --autostash origin main >> "$LOG_FILE" 2>&1 || { log "pull failed"; rm -f "$LOG_DIR/mmcoders-git-sync.lock"; exit 1; }
    git add -A
    git commit -q -m "auto-sync: $n file(s) changed $(date '+%Y-%m-%d %H:%M')" >> "$LOG_FILE" 2>&1
    if git push origin main >> "$LOG_FILE" 2>&1; then
      log "pushed: $n file(s) changed"
    else
      log "push FAILED"
    fi
    rm -f "$LOG_DIR/mmcoders-git-sync.lock"
  )
done
