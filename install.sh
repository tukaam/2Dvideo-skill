#!/usr/bin/env bash
# Install the /createv skill and its named presets (/createv-ukiyoe, /createv-myth, …)
# into the global agent skills directory (macOS/Linux).
# Also installs the Kitten TTS 2 Pico voice engine unless --skip-tts is passed.
set -uo pipefail

HERE="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
SRC="$HERE/createv"
SKILLS_ROOT="${HOME}/.agents/skills"
DEST="$SKILLS_ROOT/createv"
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

mkdir -p "$SKILLS_ROOT"
rm -rf "$DEST"
cp -R "$SRC" "$DEST"
echo "Installed /createv -> $DEST"

# Named preset skills (thin SKILL.md files that pin one look or one story shape).
SUB_SRC="$HERE/subskills"
if [ -d "$SUB_SRC" ]; then
  count=0
  for dir in "$SUB_SRC"/createv-*; do
    [ -f "$dir/SKILL.md" ] || continue
    name="$(basename "$dir")"
    rm -rf "$SKILLS_ROOT/$name"
    cp -R "$dir" "$SKILLS_ROOT/$name"
    count=$((count + 1))
  done
  # Remove stale presets from earlier installs.
  for existing in "$SKILLS_ROOT"/createv-*; do
    [ -d "$existing" ] || continue
    name="$(basename "$existing")"
    if [ ! -d "$SUB_SRC/$name" ]; then rm -rf "$existing"; fi
  done
  echo "Installed $count named presets -> $SKILLS_ROOT/createv-*"
else
  echo "! subskills folder missing - only the main /createv skill was installed."
fi

if [ "$SKIP_TTS" -eq 1 ]; then
  echo "Skipping voice engine (--skip-tts)."
  echo "Check the install: node \"$DEST/scripts/doctor.mjs\""
  exit 0
fi

if ! command -v python3 >/dev/null 2>&1 && ! command -v python >/dev/null 2>&1; then
  echo "! Python not found - skipping Kitten TTS; voiceovers will be music-only."
  echo "Check the install: node \"$DEST/scripts/doctor.mjs\""
  exit 0
fi

bash "$DEST/scripts/install_voice.sh"

echo "Check the install: node \"$DEST/scripts/doctor.mjs\""
