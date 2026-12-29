#!/bin/sh
# Scaffold a responsive reel:  sh ~/.claude/skills/responsive-reel/scripts/init.sh <folder>
# Copies the kit, writes a package.json and makes sure Playwright's Chromium is there. Refuses a folder with files in it.
set -e
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$1"
[ -n "$DEST" ] || { echo "usage: sh $0 <folder>"; exit 1; }
[ -d "$DEST" ] && [ -n "$(ls -A "$DEST" 2>/dev/null)" ] && { echo "$DEST is not empty"; exit 1; }
mkdir -p "$DEST/scripts" "$DEST/assets" "$DEST/renders" "$DEST/storyboard"
cp "$SKILL"/kit/*.mjs "$SKILL"/kit/*.sh "$SKILL/kit/layout.html" "$DEST/scripts/"
cp "$SKILL/kit/reel.json" "$DEST/reel.json"
cd "$DEST"
printf '{\n  "name": "responsive-reel",\n  "private": true,\n  "type": "module",\n  "dependencies": { "playwright": "^1.50.0" }\n}\n' > package.json
if ! node -e "require.resolve('playwright')" 2>/dev/null; then npm i --silent --no-audit --no-fund; fi
npx --yes playwright install chromium > /dev/null
echo "responsive reel kit in $DEST: fill reel.json, then follow SKILL.md"
