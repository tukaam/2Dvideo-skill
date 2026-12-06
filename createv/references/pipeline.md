# /createv — Full Pipeline Reference

Input: a single quoted topic/quote. Output: a 35–40 s bilingual (EN + HI) 9:16 anime short.

## Stage map

| Stage | Skill family | Artifact | Gate |
|---|---|---|---|
| 0. Spec | absolute | `spec.md` (promise, duration, languages, success criteria) | spec written before build |
| 1. Hooks + script | content-skills | `content/script-en.md`, `content/script-hi.md` | ≥2 EN + ≥2 HI hooks, both scripts complete |
| 2. Treatment + timeline + scene sheet | video-director | `content/scene-sheet.md`, `content/timeline.json` | 10–12 beats, 35–40 s, loop matches |
| 3. Remotion build | remotion-dev | `src/` composition | bundles without error |
| 4. Verify | absolute + video-director | still + QA report | QA checklist passes |
| 5. Deliver | — | `video.mp4`, `REPORT.md` | honest report |

## Beat structure (video-director register)

1. **The Hook (0–3 s)** — mid-chaos visual gag + bold scroll-stopper.
2. **The "Hard Way" Illusion (3–15 s)** — one person struggling, then zoom out to 100+ repeating the same waste.
3. **The 4th-Wall Pause & Smart Shift (15–25 s)** — Aryan enters, snaps fingers, sips chai, redirects to the smart alternative.
4. **The 3-Way Win (25–35 s)** — Individual win · Customer/Society win · System/Planet win.
5. **Comedic Punchline & Loop (35–40 s)** — chibi reaction / deadpan one-liner that loops to the hook.

## Scene prompt sheet requirements

For each micro-scene: timestamp & duration; VO/audio sync + SFX; camera & motion; master 2D prompt; negative prompt. Locked character prompts are pasted verbatim (see `cast-bible.md`) with only action/expression, camera and background changed.

## Timing math

- 30 fps → frames = seconds × 30.
- 10 scenes at 3/4 s ≈ 37–40 s ≈ 1110–1200 frames.
- Keep every scene 2.5–4 s. No beat longer than 5 s.

## Audio stage (EN + HI tracks)

The scaffolder produces two full-length voice tracks and muxes them:

1. `synth_sapi.ps1` — Windows SAPI TTS. Aryan = David (male), Meera = Zira (female). English lines read verbatim; Hindi lines are read as Hinglish transliteration (works with English-only voices).
2. `mix_audio.py` — numpy + ffmpeg. Places each line at its scene start, adds a lo-fi music bed + SFX, normalises to −1 dBFS, writes `en_track.wav` / `hi_track.wav`.
3. `createv.mjs` muxes the silent render into three outputs:
   - `out/video.mp4` — English audio (main)
   - `out/video_hi.mp4` — Hindi audio
   - `out/video_dual_audio.mkv` — both tracks, tagged `language=eng` / `language=hin`

Requirements: `ffmpeg` on PATH (or Remotion's bundled ffmpeg), Python 3 + `numpy`, and Windows SAPI voices (built into Windows). Without these, the video falls back to silent and a warning is printed.

## Render commands

```bash
# still (look proof)
npx remotion still src/index.tsx MyComposition out/still.png --frame=45

# draft (fast)
npx remotion render src/index.tsx MyComposition out/video_silent.mp4 --frames=0-90
ffmpeg -i out/video_silent.mp4 -i audio/en_track.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest out/video.mp4

# master (silent) then mux
npx remotion render src/index.tsx MyComposition out/video_silent.mp4 \
  --image-format jpeg --codec h264 --crf 18 --overwrite
ffmpeg -i out/video_silent.mp4 -i audio/en_track.wav -i audio/hi_track.wav \
  -map 0:v -map 1:a -map 2:a -c:v copy -c:a aac \
  -metadata:s:a:0 language=eng -metadata:s:a:1 language=hin \
  -shortest out/video_dual_audio.mkv
```
