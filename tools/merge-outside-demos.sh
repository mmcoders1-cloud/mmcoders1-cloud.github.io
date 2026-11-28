#!/usr/bin/env bash
# merge-outside-demos.sh
# Moves the demos that still live outside sites/ into sites/ and rewrites
# portfolio/js/data.js so every portfolio link keeps working.
#
# Usage:
#   bash tools/merge-outside-demos.sh
#   bash tools/merge-outside-demos.sh --archive-duplicates
#
# Safe to re-run: already-moved items are skipped.

set -uo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
SITES="$ROOT/sites"
DATA="$ROOT/portfolio/js/data.js"
ARCHIVE_DUPS=0

for arg in "$@"; do
  case "$arg" in
    --archive-duplicates) ARCHIVE_DUPS=1 ;;
    -h|--help)
      sed -n '2,11p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
      exit 0 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

[ -d "$SITES" ] || { echo "sites folder not found: $SITES" >&2; exit 1; }
[ -f "$DATA" ]  || { echo "data.js not found: $DATA" >&2; exit 1; }

move_demo() {
  local from="$1" to="$2"
  local src="$ROOT/$from" dst="$SITES/$to"
  if [ ! -e "$src" ]; then echo "  skip (not found): $from"; return 0; fi
  if [ -e "$dst" ]; then echo "  skip (target exists): sites/$to"; return 0; fi
  mkdir -p -- "$(dirname -- "$dst")"
  mv -- "$src" "$dst"
  echo "  moved: $from -> sites/$to"
}

replace_path() {
  local from="$1" to="$2"
  if grep -qF -- "$from" "$DATA"; then
    sed -i "s|$from|$to|g" "$DATA"
    echo "  path updated: $from -> $to"
  fi
}

echo "==> 1/3  move demos into sites/"
while IFS='|' read -r from to; do
  [ -n "$from" ] && move_demo "$from" "$to"
done <<'MAP'
ghofehara|ghofehara
religious|religious
other/kodbazar|kodbazar
other/income-dashboard-demo.html|income-dashboard/index.html
others/kardan|kardan
others/nextlevel-gaming|nextlevel-gaming
others/moto-school|moto-school
MAP

for dirname in other others; do
  if [ -d "$ROOT/$dirname" ]; then
    if rmdir -- "$ROOT/$dirname" 2>/dev/null; then
      echo "  removed empty folder: $dirname"
    fi
  fi
done

echo "==> 2/3  rewrite demo paths in portfolio/js/data.js"
replace_path '"ghofehara/'                        '"sites/ghofehara/'
replace_path '"religious/'                        '"sites/religious/'
replace_path '"other/kodbazar/'                   '"sites/kodbazar/'
replace_path '"other/income-dashboard-demo.html"' '"sites/income-dashboard/index.html"'
replace_path '"others/kardan/'                    '"sites/kardan/'
replace_path '"others/nextlevel-gaming/'          '"sites/nextlevel-gaming/'
replace_path '"others/moto-school/'               '"sites/moto-school/'

echo "==> 3/3  cleanup and check"
if [ -f "$ROOT/_probe_write.txt" ]; then
  rm -f -- "$ROOT/_probe_write.txt"
  echo "  removed leftover probe file"
fi

if [ "$ARCHIVE_DUPS" -eq 1 ]; then
  ARCHIVE="$ROOT/../_archive_outside_demos"
  mkdir -p -- "$ARCHIVE"
  while IFS='|' read -r name keep; do
    [ -n "$name" ] || continue
    src="$ROOT/$name"
    kept="$SITES/$keep"
    if [ -e "$src" ] && [ -e "$kept" ]; then
      dst="$ARCHIVE/$name"
      [ -e "$dst" ] && dst="$dst-$(date +%Y%m%d-%H%M%S)"
      mv -- "$src" "$dst"
      echo "  archived duplicate: $name -> $dst"
    fi
  done <<'DUPS'
permision|dastresi
attar|attari
yadaki|yadak
b2b|b2b
sarati|sarati
bazargani|bazargani
azmon|azmon
DUPS
fi

count=$(grep -c '"id": "' "$DATA")
left=0
for rel in ghofehara religious other/kodbazar other/income-dashboard-demo.html others/kardan others/nextlevel-gaming others/moto-school; do
  [ -e "$ROOT/$rel" ] && left=$((left + 1))
done

echo
echo "projects in data.js : $count  (expected 51)"
echo "outside demos left  : $left  (expected 0)"
echo
echo "Done. Open index.html and check the seven new cards:"
echo "  ghofehara (4.5) | kardan (8.5) | religious (11.5) | nextlevel-gaming (15.5)"
echo "  kodbazar (17.5) | moto-school (19.5) | income-dashboard (24.5)"
