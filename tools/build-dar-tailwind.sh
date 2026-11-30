#!/usr/bin/env bash
# Rebuild the static Tailwind CSS used by sites/dar (no runtime CDN).
# Run after changing classes in sites/dar/index.html.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cd "$TMP"
npm init -y >/dev/null 2>&1
npm i tailwindcss@4 @tailwindcss/cli@4 >/dev/null 2>&1

cat > in.css <<EOF
@import "tailwindcss";
@source "$ROOT/sites/dar/index.html";
EOF

./node_modules/.bin/tailwindcss -i in.css -o "$ROOT/sites/dar/assets/tailwind.css" --minify
echo "built: sites/dar/assets/tailwind.css"
