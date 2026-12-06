#!/usr/bin/env python3
"""
kitten_tts.py — voiceover lines via Kitten TTS 2 Pico (KittenML).

Model: KittenML/kitten-tts-2-pico
  7.2M params/language, 24 kHz, ONNX int8 (~8 MB), CPU only.
  Languages used here: en (Eleanor/Edith/Otis/Frank), hi (Priya/Arjun).

Usage:
  python kitten_tts.py --manifest <audio_manifest.json> --out-dir <dir> --lang en|hi

Writes <out-dir>/<lang>_<SceneId>.wav  (mono 24 kHz) — the same naming the
mixer expects, so it is a drop-in replacement for synth_sapi.ps1.

Install:  pip install kittenml soundfile
"""
import argparse
import json
import os
import sys

VOICES = {
    "en": {"MEERA": "Eleanor", "ARYAN": "Otis"},
    "hi": {"MEERA": "Priya", "ARYAN": "Arjun"},
}
SAMPLE_RATE = 24000


def text_for(line, lang):
    # Native Devanagari for Hindi (Kitten speaks Hindi directly, no transliteration)
    return (line.get("hiText") if lang == "hi" else line.get("enText")) or ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--lang", default="en", choices=["en", "hi"])
    ap.add_argument("--model", default="KittenML/kitten-tts-2-pico")
    ap.add_argument("--weights", default="int8", choices=["int8", "int4"])
    args = ap.parse_args()

    try:
        from kittenml import KittenTTS
        import soundfile as sf
    except Exception as e:  # noqa: BLE001
        print(f"  ! kittenml not installed ({e})", file=sys.stderr)
        return 2

    with open(args.manifest, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    lines = manifest.get("lines", [])
    if not lines:
        print("  ! manifest has no lines", file=sys.stderr)
        return 2

    os.makedirs(args.out_dir, exist_ok=True)
    print(f"Loading {args.model} ({args.weights}) ...")
    try:
        model = KittenTTS(args.model, weights=args.weights)
    except TypeError:
        model = KittenTTS(args.model)
    except Exception as e:  # noqa: BLE001
        print(f"  ! model load failed: {e}", file=sys.stderr)
        return 3

    voice_map = VOICES.get(args.lang, VOICES["en"])
    written = 0
    for ln in lines:
        text = text_for(ln, args.lang).strip()
        if not text:
            print(f"  [warn] empty text for {ln['id']}", file=sys.stderr)
            continue
        voice = voice_map.get(ln.get("speaker", "ARYAN"), list(voice_map.values())[0])
        speed = 1.05 if ln.get("speaker") == "MEERA" else 0.98
        try:
            audio = model.generate(text, voice=voice, speed=speed)
        except TypeError:
            audio = model.generate(text, voice=voice)
        except Exception as e:  # noqa: BLE001
            print(f"  [warn] {ln['id']} failed ({e}); retrying default voice", file=sys.stderr)
            audio = model.generate(text)

        if isinstance(audio, tuple):
            audio = audio[0]

        path = os.path.join(args.out_dir, f"{args.lang}_{ln['id']}.wav")
        sf.write(path, audio, SAMPLE_RATE)
        written += 1
        print(f"  {ln['id']} [{ln.get('speaker')}/{voice}] -> {os.path.basename(path)}")

    print(f"Kitten TTS done: {written}/{len(lines)} lines ({args.lang})")
    return 0 if written else 4


if __name__ == "__main__":
    sys.exit(main())
