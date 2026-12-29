#!/bin/sh
# Scaffold an aesthetic promo:  sh ~/.claude/skills/aesthetic-promo/scripts/init.sh <folder>
# Copies the kit, writes package.json, installs Playwright's Chromium, checks Python has numpy, scipy and Pillow.
set -e
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$1"
[ -n "$DEST" ] || { echo "usage: sh $0 <folder>"; exit 1; }
[ -d "$DEST" ] && [ -n "$(ls -A "$DEST" 2>/dev/null)" ] && { echo "$DEST is not empty"; exit 1; }
mkdir -p "$DEST/scripts" "$DEST/assets/logos" "$DEST/picks/src" "$DEST/bg" "$DEST/storyboard" "$DEST/renders"
cp "$SKILL"/kit/*.mjs "$SKILL"/kit/*.py "$DEST/scripts/"
cp "$SKILL/kit/reel.json" "$SKILL/kit/look.json" "$DEST/"
cp "$SKILL"/assets/logos/*.png "$DEST/assets/logos/" 2>/dev/null || true
cd "$DEST"
printf '{\n  "name": "aesthetic-promo",\n  "private": true,\n  "type": "module",\n  "dependencies": { "playwright": "^1.50.0" }\n}\n' > package.json
if ! node -e "require.resolve('playwright')" 2>/dev/null; then npm i --silent --no-audit --no-fund; fi
npx --yes playwright install chromium > /dev/null
${PYTHON:-python} -c "import numpy, scipy, PIL" 2>/dev/null || echo "WARNING: this Python lacks numpy/scipy/Pillow: pip install numpy scipy pillow (or set PYTHON=<python with them>)"
echo "aesthetic promo kit in $DEST: follow SKILL.md"
