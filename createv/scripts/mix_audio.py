#!/usr/bin/env python3
"""
mix_audio.py — build two full-length voice tracks (English / Hindi-Hinglish)
with a soft lo-fi music bed + subtle SFX, aligned to scene start times.

Requires: numpy, ffmpeg on PATH.
Reads:  <lines-dir>/en_<id>.wav and hi_<id>.wav + manifest (for start times)
Writes: en_track.wav, hi_track.wav  (44100 Hz stereo 16-bit)
"""
import argparse, json, os, subprocess, sys, wave
import numpy as np

SR = 44100


def decode_mono(path):
    """Decode any wav to float32 mono at SR using ffmpeg."""
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    raw = subprocess.check_output(cmd)
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    return data


def make_background(n, sr):
    """Soft lo-fi chord pad + gentle kick + vinyl noise."""
    t = np.arange(n, dtype=np.float64) / sr
    out = np.zeros(n, dtype=np.float32)

    # chord progression (A minor, F, C, G) — frequencies in Hz
    prog = [
        [220.00, 261.63, 329.63],   # Am
        [174.61, 220.00, 261.63],   # F
        [261.63, 329.63, 392.00],   # C
        [196.00, 246.94, 293.66],   # G
    ]
    seg = 2.0  # seconds per chord
    seg_len = int(seg * sr)
    for i in range(0, n, seg_len):
        chord = prog[(i // seg_len) % len(prog)]
        seg_n = min(seg_len, n - i)
        local_t = np.arange(seg_n) / sr
        # smooth swell envelope (attack/decay)
        env = np.minimum(1.0, local_t / 0.6) * np.minimum(1.0, (seg - local_t) / 0.8)
        env = np.clip(env, 0, 1)
        wave_sum = np.zeros(seg_n)
        for f in chord:
            # detune slightly for warmth
            wave_sum += np.sin(2 * np.pi * f * local_t)
            wave_sum += 0.5 * np.sin(2 * np.pi * (f * 1.005) * local_t)
        out[i:i + seg_n] += (wave_sum / (len(chord) * 1.5)) * env * 0.10

    # gentle kick every 0.5 s
    beat = 0.5
    for k in range(int(n / (beat * sr))):
        start = int(k * beat * sr)
        ln = min(int(0.18 * sr), n - start)
        if ln <= 0:
            break
        lt = np.arange(ln) / sr
        env = np.exp(-lt * 22)
        out[start:start + ln] += np.sin(2 * np.pi * 60 * lt) * env * 0.10

    # hi-hat ticks
    rng = np.random.default_rng(7)
    for k in range(int(n / (0.25 * sr))):
        start = int(k * 0.25 * sr)
        ln = min(int(0.05 * sr), n - start)
        if ln <= 0:
            break
        env = np.exp(-np.arange(ln) / sr * 60)
        out[start:start + ln] += rng.standard_normal(ln).astype(np.float32) * env * 0.02

    # vinyl noise bed
    out += rng.standard_normal(n).astype(np.float32) * 0.004
    return out


def whoosh(n, sr, dur=0.45):
    """Short filtered noise whoosh."""
    ln = int(dur * sr)
    rng = np.random.default_rng(3)
    noise = rng.standard_normal(ln).astype(np.float32)
    # simple envelope rise-fall
    env = np.sin(np.linspace(0, np.pi, ln)).astype(np.float32)
    # crude lowpass by cumulative smoothing
    kernel = np.ones(9) / 9.0
    noise = np.convolve(noise, kernel, mode="same").astype(np.float32)
    return noise * env * 0.12


def build_track(manifest, lines_dir, lang):
    total = max(l["start"] for l in manifest["lines"]) + 6  # seconds
    n = int(total * SR)
    mix = make_background(n, SR)

    for ln in manifest["lines"]:
        path = os.path.join(lines_dir, f"{lang}_{ln['id']}.wav")
        if not os.path.exists(path):
            print(f"  [warn] missing {path}", file=sys.stderr)
            continue
        voice = decode_mono(path) * 1.0
        start = int(ln["start"] * SR)
        end = min(start + len(voice), n)
        mix[start:end] += voice[: end - start]
        # scene-change whoosh
        w = whoosh(n, SR)
        wend = min(start + len(w), n)
        mix[start:wend] += w[: wend - start]

    # normalise to -1 dBFS
    peak = float(np.max(np.abs(mix))) or 1.0
    target = 0.89
    if peak > target:
        mix = mix * (target / peak)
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
    ap.add_argument("--out-en", required=True)
    ap.add_argument("--out-hi", required=True)
    args = ap.parse_args()

    with open(args.manifest, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    print("Mixing English track…")
    en = build_track(manifest, args.lines_dir, "en")
    write_wav_stereo(args.out_en, en)

    print("Mixing Hindi track…")
    hi = build_track(manifest, args.lines_dir, "hi")
    write_wav_stereo(args.out_hi, hi)

    print(f"Done:\n  {args.out_en}\n  {args.out_hi}")


if __name__ == "__main__":
    main()
