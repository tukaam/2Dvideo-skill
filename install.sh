#!/usr/bin/env bash
# Install the /createv skill into the global agent skills directory (macOS/Linux)
set -euo pipefail

HERE="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
SRC="$HERE/createv"
DEST="${HOME}/.agents/skills/createv"

if [ ! -d "$SRC" ]; then
  echo "Could not find skill source at: $SRC" >&2
  exit 1
fi

mkdir -p "$(dirname "$DEST")"
rm -rf "$DEST"
cp -R "$SRC" "$DEST"
echo "✓ Installed /createv -> $DEST"
echo "  Verify SKILL.md:"
head -n 5 "$DEST/SKILL.md"
