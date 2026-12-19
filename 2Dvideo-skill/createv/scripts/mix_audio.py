#!/usr/bin/env python3
"""
mix_audio.py — build one full-length voice track in the requested language,
with a soft lo-fi music bed + subtle SFX, aligned to scene start times.

Usage:
  python mix_audio.py --manifest <audio_manifest.json> --lines-dir <dir> \
      --lang en --out <track.wav>

Reads  <lines-dir>/<lang>_<id>.wav  (produced by synth_sapi.ps1)
Writes a 44100 Hz stereo 16-bit WAV.
"""
import argparse
import json
import os
import subprocess
import sys
import wave

import numpy as np

SR = 44100


def decode_mono(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def decode_mono_fitted(path, max_seconds):
    """Decode a line and make sure it fits in max_seconds.

    Speeds the line up with ffmpeg's pitch-preserving `atempo` when needed,
    then hard-trims + fades if it still overruns.
    """
    voice = decode_mono(path)
    dur = len(voice) / SR
    if max_seconds <= 0.2 or dur <= max_seconds:
        return voice

    tempo = min(dur / max_seconds, 1.45)
    cmd = [
        "ffmpeg", "-v", "error", "-i", path,
        "-filter:a", f"atempo={tempo:.4f}",
        "-ac", "1", "-ar", str(SR), "-f", "s16le", "-",
    ]
    try:
        raw = subprocess.check_output(cmd)
        voice = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    except subprocess.CalledProcessError:
        pass  # keep the un-stretched voice; trim below

    limit = int(max_seconds * SR)
    if len(voice) > limit:
        voice = voice[:limit].copy()
        fade = min(int(0.06 * SR), len(voice))
        if fade > 0:
            voice[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return voice


def make_background(n, sr):
    """Soft lo-fi chord pad + gentle kick + hats + vinyl noise."""
    out = np.zeros(n, dtype=np.float32)

    prog = [
        [220.00, 261.63, 329.63],   # Am
        [174.61, 220.00, 261.63],   # F
        [261.63, 329.63, 392.00],   # C
        [196.00, 246.94, 293.66],   # G
    ]
    seg = 2.0
    seg_len = int(seg * sr)
    for i in range(0, n, seg_len):
        chord = prog[(i // seg_len) % len(prog)]
        seg_n = min(seg_len, n - i)
        local_t = np.arange(seg_n) / sr
        env = np.minimum(1.0, local_t / 0.6) * np.minimum(1.0, (seg - local_t) / 0.8)
        env = np.clip(env, 0, 1)
        wave_sum = np.zeros(seg_n)
        for f in chord:
            wave_sum += np.sin(2 * np.pi * f * local_t)
            wave_sum += 0.5 * np.sin(2 * np.pi * (f * 1.005) * local_t)
        out[i:i + seg_n] += (wave_sum / (len(chord) * 1.5)) * env * 0.10

    beat = 0.5
    for k in range(int(n / (beat * sr))):
        start = int(k * beat * sr)
        ln = min(int(0.18 * sr), n - start)
        if ln <= 0:
            break
        lt = np.arange(ln) / sr
        out[start:start + ln] += np.sin(2 * np.pi * 60 * lt) * np.exp(-lt * 22) * 0.10

    rng = np.random.default_rng(7)
    for k in range(int(n / (0.25 * sr))):
        start = int(k * 0.25 * sr)
        ln = min(int(0.05 * sr), n - start)
        if ln <= 0:
            break
        env = np.exp(-np.arange(ln) / sr * 60)
        out[start:start + ln] += rng.standard_normal(ln).astype(np.float32) * env * 0.02

    out += rng.standard_normal(n).astype(np.float32) * 0.004
    return out


def whoosh(sr, dur=0.45):
    ln = int(dur * sr)
    rng = np.random.default_rng(3)
    noise = rng.standard_normal(ln).astype(np.float32)
    env = np.sin(np.linspace(0, np.pi, ln)).astype(np.float32)
    noise = np.convolve(noise, np.ones(9) / 9.0, mode="same").astype(np.float32)
    return noise * env * 0.12


def build_track(manifest, lines_dir, lang):
    total = max(l["start"] for l in manifest["lines"]) + 6
    n = int(total * SR)
    mix = make_background(n, SR)

    for ln in manifest["lines"]:
        path = os.path.join(lines_dir, f"{lang}_{ln['id']}.wav")
        if not os.path.exists(path):
            print(f"  [warn] missing {path}", file=sys.stderr)
            continue
        # Leave a small gap so one scene's voice never bleeds into the next.
        window = float(ln.get("durationSeconds") or 4.0) - 0.2
        voice = decode_mono_fitted(path, window)
        start = int(ln["start"] * SR)
        end = min(start + len(voice), n)
        mix[start:end] += voice[: end - start]
        w = whoosh(SR)
        wend = min(start + len(w), n)
        mix[start:wend] += w[: wend - start]

    peak = float(np.max(np.abs(mix))) or 1.0
    if peak > 0.89:
        mix = mix * (0.89 / peak)
    return mix


def write_wav_stereo(path, mono):
    pcm = np.clip(mono, -1, 1)
    pcm16 = (pcm * 32767).astype(np.int16)
    stereo = np.empty((len(pcm16), 2), dtype=np.int16)
    stereo[:, 0] = pcm16
    stereo[:, 1] = pcm16
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(stereo.tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--lines-dir", required=True)
    ap.add_argument("--lang", default="en", choices=["en", "hi"])
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    with open(args.manifest, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    print(f"Mixing {args.lang} track...")
    track = build_track(manifest, args.lines_dir, args.lang)
    write_wav_stereo(args.out, track)
    print(f"Done: {args.out}")


if __name__ == "__main__":
    main()
