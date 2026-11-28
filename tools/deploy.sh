#!/usr/bin/env bash
# deploy.sh - sync this site to the host over SSH (rsync, with a tar fallback).
#
# First time:
#   cp tools/deploy.env.example ../.deploy.env
#   nano ../.deploy.env
#
# Usage:
#   bash tools/deploy.sh --dry-run    # show what would change, upload nothing
#   bash tools/deploy.sh              # upload changes
#   bash tools/deploy.sh --delete     # also remove remote files deleted locally
#   MMCODERS_TAR=1 bash tools/deploy.sh   # force the tar fallback (no rsync on host)

set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${MMCODERS_ENV:-$(cd -- "$ROOT/.." && pwd)/.deploy.env}"

if [ ! -f "$ENV_FILE" ]; then
  echo "missing config: $ENV_FILE" >&2
  echo "create it with:" >&2
  echo "  cp \"$ROOT/tools/deploy.env.example\" \"$ENV_FILE\"" >&2
  echo "  nano \"$ENV_FILE\"" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
. "$ENV_FILE"
set +a

: "${DEPLOY_HOST:?DEPLOY_HOST is empty in $ENV_FILE}"
: "${DEPLOY_USER:?DEPLOY_USER is empty in $ENV_FILE}"
DEPLOY_PORT="${DEPLOY_PORT:-22}"
: "${DEPLOY_PATH:?DEPLOY_PATH is empty in $ENV_FILE}"
DEPLOY_KEY="${DEPLOY_KEY:-}"

SSH_ARGS=(-p "$DEPLOY_PORT" -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15)
if [ -n "$DEPLOY_KEY" ] && [ -f "$DEPLOY_KEY" ]; then
  SSH_ARGS+=(-i "$DEPLOY_KEY")
fi

DELETE=0
DRY=0
for arg in "$@"; do
  case "$arg" in
    --delete) DELETE=1 ;;
    --dry-run|-n) DRY=1 ;;
    -h|--help) sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

# Both "name" and "./name" forms are listed because rsync and tar match them
# differently; duplicated rules are harmless.
EXCLUDES=(
  '--exclude=.git'
  '--exclude=./.git'
  '--exclude=.deploy.env'
  '--exclude=./.deploy.env'
  '--exclude=.well-known'
  '--exclude=./.well-known'
  '--exclude=tools'
  '--exclude=./tools'
  '--exclude=_probe*'
  '--exclude=./_probe*'
  '--exclude=*.tmp'
  '--exclude=*.swp'
  '--exclude=.DS_Store'
  '--exclude=Thumbs.db'
)

TARGET="$DEPLOY_USER@$DEPLOY_HOST"
echo "==> $ROOT/  ->  $TARGET:$DEPLOY_PATH"

echo "==> checking ssh connection ..."
if ! ssh "${SSH_ARGS[@]}" -o BatchMode=yes "$TARGET" 'echo ok' >/dev/null 2>&1; then
  echo "ssh failed. check DEPLOY_HOST / DEPLOY_USER / DEPLOY_PORT / DEPLOY_KEY in $ENV_FILE," >&2
  echo "and make sure the public key is installed with: ssh-copy-id ..." >&2
  exit 1
fi
echo "    ssh ok"

REMOTE_RSYNC=""
if [ "${MMCODERS_TAR:-0}" != "1" ]; then
  REMOTE_RSYNC=$(ssh "${SSH_ARGS[@]}" "$TARGET" 'command -v rsync 2>/dev/null' 2>/dev/null | tail -n 1 || true)
fi

if [ -n "$REMOTE_RSYNC" ]; then
  # -a without owner/group: on shared hosts rsync often cannot chown and would
  # otherwise exit with code 23 on every run.
  OPTS=(-rltz --no-o --no-g --human-readable --stats "${EXCLUDES[@]}")
  [ "$DELETE" = 1 ] && OPTS+=(--delete)
  [ "$DRY" = 1 ] && OPTS+=(--dry-run)
  rsync "${OPTS[@]}" --rsync-path="$REMOTE_RSYNC" -e "ssh ${SSH_ARGS[*]}" \
    "$ROOT/" "$TARGET:$DEPLOY_PATH/"
else
  echo "    (rsync not found on host: streaming a tar archive instead)"
  if [ "$DELETE" = 1 ]; then
    echo "--delete needs rsync on the host; aborting" >&2
    exit 2
  fi
  if [ "$DRY" = 1 ]; then
    echo "    dry run: would stream $(du -sh --exclude=.git --exclude=tools "$ROOT" 2>/dev/null | cut -f1) to the host"
    exit 0
  fi
  tar -czf - -C "$ROOT" "${EXCLUDES[@]}" . \
    | ssh "${SSH_ARGS[@]}" "$TARGET" "mkdir -p '$DEPLOY_PATH' && tar -xzf - -C '$DEPLOY_PATH'"
fi

echo "==> done"
