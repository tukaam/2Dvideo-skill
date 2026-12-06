#!/usr/bin/env bash
# Install the /createv skill into the global agent skills directory (macOS/Linux).
# Also installs the Kitten TTS 2 Pico voice engine unless --skip-tts is passed.
set -uo pipefail

HERE="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
SRC="$HERE/createv"
DEST="${HOME}/.agents/skills/createv"
SKIP_TTS=0

for arg in "$@"; do
  case "$arg" in
    --skip-tts) SKIP_TTS=1 ;;
  esac
done

if [ ! -d "$SRC" ]; then
  echo "Could not find skill source at: $SRC" >&2
  exit 1
fi

mkdir -p "$(dirname "$DEST")"
rm -rf "$DEST"
cp -R "$SRC" "$DEST"
echo "Installed /createv -> $DEST"

if [ "$SKIP_TTS" -eq 1 ]; then
  echo "Skipping voice engine (--skip-tts)."
  exit 0
fi

if ! command -v python3 >/dev/null 2>&1 && ! command -v python >/dev/null 2>&1; then
  echo "! Python not found - skipping Kitten TTS; voiceovers will be music-only."
  exit 0
fi

bash "$DEST/scripts/install_voice.sh"

echo "Verify SKILL.md:"
head -n 5 "$DEST/SKILL.md"
