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

PY=""
for candidate in python3 python; do
  if command -v "$candidate" >/dev/null 2>&1; then PY="$candidate"; break; fi
done

if [ -z "$PY" ]; then
  echo "! Python not found — skipping Kitten TTS; voiceovers will be music-only."
  exit 0
fi

echo "Installing voice engine: pip install kittenml soundfile ..."
if ! "$PY" -m pip install --disable-pip-version-check kittenml soundfile; then
  echo "! pip install failed — voiceovers will be music-only."
  exit 0
fi

echo "Downloading model KittenML/kitten-tts-2-pico (~8 MB, cached by Hugging Face) ..."
if "$PY" -c "from kittenml import KittenTTS; KittenTTS('KittenML/kitten-tts-2-pico'); print('Kitten TTS 2 Pico ready')"; then
  echo "Voice engine ready (English + Hindi voices)."
else
  echo "! Model download failed — voiceovers will be music-only."
fi

echo "Verify SKILL.md:"
head -n 5 "$DEST/SKILL.md"
