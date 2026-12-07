#!/usr/bin/env bash
# Install the Kitten TTS 2 Pico voice engine for /createv.
set -uo pipefail

PY="${PYTHON:-python3}"
command -v "$PY" >/dev/null 2>&1 || PY="python"
command -v "$PY" >/dev/null 2>&1 || { echo "Python not found"; exit 1; }

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REQ="$HERE/requirements.txt"
[ -f "$REQ" ] || REQ="$(dirname "$HERE")/requirements.txt"

echo "== /createv voice engine: Kitten TTS 2 Pico =="

# Step 1 pulls kittenml 0.9.7 + its whole dependency tree (torch, transformers,
# onnxruntime, librosa...). That tree is what 0.9.9 needs but does not declare.
echo "[1/4] pip install kittenml soundfile (dependency tree, ~1 GB)"
"$PY" -m pip install --disable-pip-version-check kittenml soundfile || exit 1

# kittenml 0.9.9 is required for kitten-tts-2-pico ("KITTEN2_TINY").
# Its metadata asks for misaki>=0.9.4, absent on PyPI, so pip backtracks to
# 0.9.7 (no Pico support). Installing 0.9.9 without deps fixes that.
echo "[2/4] pip install --no-deps kittenml==0.9.9"
"$PY" -m pip install --disable-pip-version-check --no-deps "kittenml==0.9.9" || exit 1

echo "[3/4] pip install -r requirements.txt"
if [ -f "$REQ" ]; then
  "$PY" -m pip install --disable-pip-version-check -r "$REQ" || exit 1
else
  "$PY" -m pip install --disable-pip-version-check misaki==0.7.4 num2words spacy numpy soundfile || exit 1
fi

echo "[4/4] downloading model + smoke test (KittenML/kitten-tts-2-pico)"
"$PY" -c "from kittenml import KittenTTS; m = KittenTTS('KittenML/kitten-tts-2-pico'); print('voices:', m.available_voices)"

if [ $? -eq 0 ]; then
  echo "Voice engine ready (English: Eleanor/Otis, Hindi: Priya/Arjun)."
else
  echo "! Voice engine not ready - /createv will fall back to Windows SAPI / music-only."
  exit 1
fi
