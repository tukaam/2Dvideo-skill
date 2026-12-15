# /createv — Full Pipeline Reference

Input: a single quoted topic, quote, story or promo line. Output: a **60 s or longer** vertical (9:16) anime short with **English subtitles** and a voiceover in the requested language (English by default).

## Stage map

| Stage | Skill family | Artifact | Gate |
|---|---|---|---|
| 0. Spec | absolute | `spec.md` (promise, duration, languages, style, success criteria) | spec written before build |
| 1. Hooks + script | content-skills | `content/script.md` | niche-appropriate hook + complete 10-beat script |
| 2. Treatment + timeline + scene sheet | video-director | `content/scene-sheet.md`, `content/timeline.json` | 15+ shots, 60 s minimum, loop matches, each beat carries palette + backdrop + camera + gestures + timing + layer stack |
| 3. Remotion build | remotion-dev | `src/` composition | bundles without error |
| 4. Verify | absolute + video-director | still + QA report | QA checklist passes |
| 5. Deliver | — | `video.mp4`, `REPORT.md` | honest report |

The **style** (`--style`, default `anime`) is chosen at stage 0 and rides through every later stage: it narrows the palettes and backdrops the generator may use, replaces the art direction in the scene sheet, and picks the paper/ink skin and caption voice in the render (`styles.mjs` + `src/style.ts`). Six presets ship; the map to the wider Lemo-Opuscar library and the recipe for adding one are in `style-library.md`.

## Genre structures (video-director register)

The tee is picked from the prompt (`detectGenre`) or forced with `--genre`. Each genre fills ten 4 s beats from the same 13-role vocabulary (`hook`, `hard`, `cost`, `pause`, `shift`, `win`, `proof`, `scale`, `count`, `loop`, `truth`, `demo`, `ask`):

| Genre | Beat order | Reads as |
|---|---|---|
| `explainer` | hook → hard → cost → pause → shift → **demo** → proof → scale → count → loop | teaches a method, one step at a time |
| `comparison` | hook → hard → cost → pause → shift → **win** → proof → scale → count → loop | old way vs the fix |
| `listicle` | hook → **cost** → **hard** → pause → shift → win → demo → proof → count → loop | N mistakes / N steps |
| `story` | hook → hard → cost → pause → shift → win → proof → **ask** → count → loop | a small narrative arc |
| `myth` | hook → **truth** → hard → cost → pause → shift → proof → win → count → loop | myth → correction |
| `promo` | hook → hard → **shift** → demo → win → proof → cost → scale → count → loop | product/problem/solution |
| `motivation` | hook → hard → cost → pause → shift → **scale** → proof → win → count → loop | quote-driven push |
| `quote` | hook → **truth** → cost → pause → shift → proof → win → scale → count → loop | one line, unpacked |

Because beats are roles rather than fixed scene numbers, decor and VFX follow the beat: `cost` → crowd grid, `scale` → orbited planet, `count` → countdown numeral, `proof` → before/after split, `pause`/`loop` → rising steam.

## The visual, colour and motion engine

| Concern | Source of truth |
|---|---|
| Palettes (10) | `src/theme.ts` → `PALETTES`, selected per scene via `PALETTE_SETS` (`warm`/`cool`/`neon`/`calm`/`editorial`) |
| Backdrops (8) | `src/components/Backdrop.tsx` — studio, room, city, transit, rooftop, space, grid, paper |
| Camera | `push`, `pull`, `pan-left`, `pan-right`, `handheld`, `static` + parallax |
| Motion | gestures (`idle`, `point`, `sip`, `wave`, `shrug`, `hold`, `think`), expressions, walk-in/out |
| VFX | `src/components/Vfx.tsx` — speed lines, sunbeams, dark aura, sparkles, chibi burst, sweat-drop, grain, vignette |
| Enhancement stack | `src/components/Layers.tsx` — depth haze, atmosphere (dust/petals/rain/embers), foreground (bokeh/dust/sparks), bloom, colour grade, halation |
| Anime timing | `src/motion/timing.ts` — acting beat, smears, impact frames, hit point, drawing rate |
| Motion FX | `src/components/Motion.tsx` — entrance, word reveal, smear, impact frame, motion trail, whip pan, moving hold |
| Shot performance | `src/motion/performance.ts` — arm swing with anticipation/overshoot, body hop + squash, look-at, camera punch-ins and impact shake |
| Beat furniture | `src/components/BeatGraphics.tsx` — role-specific moving graphics behind the cast |
| Graphic-only beats | `src/components/KineticScene.tsx` — the composition used when a scene has `focus: "none"` |

Every scene therefore has its own palette + backdrop + camera move + gesture pair, while the locked cast (`assets/HeroCharacter.tsx`, `assets/Meera.tsx`) keeps the same design. A generator post-pass guarantees at least half the beats (min 5) are two-shots so no video turns into a monologue.

A repeated role (a 60 s cut repeats several) rotates palette, backdrop and camera so the same beat never returns looking identical.

### When a beat has no cast
Three roles — `truth`, `proof`, `count` — read better as motion design than as dialogue: a stamp, a bar chart, a countdown. Those scenes are generated with `focus: "none"`, and `Scene.tsx` renders `KineticScene` instead of a cast-decorated stage: a headline slams in on the hit frame, the graphic builds with the beat, rings expand from the centre, a chapter bar tracks the shot, and the caption still runs. `--all-cast` disables this and keeps Aryan and Meera in every shot. The scene prompt mirrors the choice (`L2 CAST LOCK — none this beat`), so a still generator does not paint characters into a graphic frame.

## Enhancement layer stack (per beat)

Composited in this order, all frame-driven CSS, no assets:

```
backdrop → style ground (paper / ink duotone / plate / halftone-grid) → depth haze → decor/VFX → cast
→ foreground bokeh → atmosphere → style finish (plate drift, ink bleed) → bloom → grade → vignette → halation → grain → captions
```

`layersFor(paletteKey, role, backdrop)` derives the values; they are also printed into the scene prompt as `L4`–`L8` so a still generator can reproduce the shot. `L11 STYLE` carries the chosen preset's art direction and `L12 NEGATIVE` merges the style's avoid-list; see `style-library.md`.

## Anime timing (per beat)

| Element | Rule |
|---|---|
| Acting beat | anticipation (−18%) → action (`easeOutQuint`) → overshoot (+8%) → settle |
| Performance | the arm swings from its rest pose into the gesture on the hit, the body hops and squashes, the head turns to the person being addressed |
| Second beat | shots longer than 100 frames get a smaller reprise beat at hit + 58 |
| Weight shift | slow ±9 px side-to-side all shot long, so a pose is never a still |
| Hit point | action lands at 34% of the shot |
| Smear | 1 frame (2 max), stretch along travel, squash across, anchored on the character's own centre |
| Impact frame | 1–2 frames, invert + focus lines starting outside the cast silhouette |
| Whip pan | every cut: 5–6 frames, 22% travel, 16% scale-up so no gap, blur 7 px → 0 |
| Camera | punch-in on the hit (+4.5%) + 6-frame impact shake, on top of the scene's own move |
| Drawing rate | `smooth` 30/s · `twos` 15/s · `threes` 10/s (`--anim`) |
| Holds | always a moving hold — drift, never a freeze |

Details and the frame-budget table: `animation-timing.md`.

## Scene prompt sheet requirements

For each micro-scene: timestamp & duration; VO/audio sync + SFX; camera & motion; **timing** (drawing rate, hit point, impact, whip); palette + backdrop; gesture pair + expressions; master 2D prompt; the enhancement layer stack (`L1`–`L11 STYLE`, `L12 NEGATIVE`); negative prompt. Locked character prompts are pasted verbatim (see `cast-bible.md`) with only action/expression, camera and background changed. For a `focus: "none"` beat, `L2` and `L9` say so — no faces, no hands, the graphic carries the frame.

## Timing math

- 30 fps → frames = seconds × 30.
- 60 s minimum → 15 shots × 4 s = 1800 frames. 90 s → 22 shots.
- The ten story beats come from the genre; the extra shots are bridge beats woven between them (see `BRIDGES` in `createv.mjs`), each a real beat with its own look.
- Script lines are fitted at ~15 characters per second; `atempo` is capped at 1.45 so a line never turns into chipmunk speech.
- Keep every scene 2.5–4 s. No beat longer than 5 s.

## Audio stage (Kitten TTS 2 Pico)

The scaffolder produces one full-length voice track in the requested language and muxes it:

1. `kitten_tts.py` — [`KittenML/kitten-tts-2-pico`](https://huggingface.co/KittenML/kitten-tts-2-pico) via `pip install -r requirements.txt`, then `pip install --no-deps kittenml==0.9.9` (first Pico-capable release; its metadata asks for a `misaki` version that was never published, which is why it needs `--no-deps`). 24 kHz, int8 ONNX ≈ 8 MB, CPU-only. Voices: `Eleanor`/`Otis` (EN), `Priya`/`Arjun` (HI). Hindi is spoken natively in Devanagari — no transliteration.
2. `synth_sapi.ps1` — fallback used only when `kittenml` is unavailable. Reads Hinglish transliteration for `--lang hi` because stock Windows voices cannot read Devanagari.
3. `mix_audio.py` — numpy + ffmpeg. Places each line at its scene start, adds a lo-fi music bed + SFX, normalises to −1 dBFS, writes `<lang>_track.wav`.
4. `createv.mjs` muxes the silent render:
   - `out/video.mp4` — voiceover in the requested language (English by default), English subtitles burned in
   - `out/video_dual_audio.mkv` — only with `--dual-audio` (both `eng` + `hin` tracks)

Language rule: English by default; if the prompt names a language (`in Hindi`, `hindi mein`, `हिंदी में`) or `--lang hi` is passed, the voiceover switches. **Subtitles are always English.**

Without Python/TTS the video falls back to a music-only track and a warning is printed.

## Render commands

```bash
# still (look proof)
npx remotion still src/index.tsx MyComposition out/still.png --frame=45

# draft (fast)
npx remotion render src/index.tsx MyComposition out/video_silent.mp4 --frames=0-90
ffmpeg -i out/video_silent.mp4 -i audio/en_track.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest out/video.mp4

# master (silent) then mux the voiceover track built for the requested language
npx remotion render src/index.tsx MyComposition out/video_silent.mp4 \
  --image-format jpeg --codec h264 --crf 18 --overwrite
ffmpeg -i out/video_silent.mp4 -i audio/en_track.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac \
  -metadata:s:a:0 language=eng -shortest out/video.mp4

# optional dual-audio master (needs both en_track.wav and hi_track.wav)
ffmpeg -i out/video_silent.mp4 -i audio/en_track.wav -i audio/hi_track.wav \
  -map 0:v -map 1:a -map 2:a -c:v copy -c:a aac \
  -metadata:s:a:0 language=eng -metadata:s:a:1 language=hin \
  -shortest out/video_dual_audio.mkv
```
