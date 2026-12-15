# /createv — Topic → 2D Anime Short (English subtitles · language-aware voiceover)

**Repo:** <https://github.com/tukaam/2Dvideo-skill>

`/createv` is an agent skill that turns a single quoted topic, quote, story, explainer, myth, listicle, comparison or promo into a finished **vertical 9:16 anime-style video of 60 seconds or longer** for YouTube Shorts, Instagram Reels and TikTok — **English subtitles on screen, voiceover in the language you ask for (English by default)** — featuring the recurring locked cast **Aryan & Meera**, animated in every scene and placed in a palette/background that matches the script's mood.

Every shot is composited through a layered 2D enhancement stack (depth haze → atmosphere → foreground bokeh → bloom → colour grade → vignette → halation → grain) and animated with anime timing rather than CSS easing: an acting beat with anticipation and overshoot, 1-frame smears on fast moves, 2-frame impact frames on punchlines, and an optional on-twos drawing rate for a TV-anime feel.

Everything ships inside this repo: the skill instructions, the references, the scaffolder script, the TTS pipeline and a complete Remotion project template. No external skill packs are required.

## How it works

| Stage | What it does | Output |
|---|---|---|
| **1. Script** | Reads the prompt, picks a genre, and writes the story beats: English subtitle lines plus the voiceover lines in the requested language | `content/script.md` |
| **2. Scene sheet** | Expands the beats into **15+ timed 4 s shots (60 s minimum)** — each with its own palette, backdrop, camera move, gestures, expressions, SFX, timing sheet and layered prompt | `content/scene-sheet.md`, `content/timeline.json` |
| **3. Render** | Scaffolds a Remotion project from `template/`, builds the voiceover + music bed, renders 1080×1920 at 30 fps and muxes the audio | `out/<slug>/video.mp4` |
| **4. Verify** | Runs the QA gate: format, duration, English subtitles, locked character design, motion, look changes, loop, audio levels | QA report |

## Usage

In an agent that has this skill installed:

```
/createv "Hard work is overrated when you ignore tools that already exist..."
/createv "100 people driving solo cars in traffic vs. taking the metro"
/createv "The myth of 10,000 hours"
/createv "Discipline is choosing what you want most over what you want now"
```

Any input maps to a genre automatically (`explainer`, `comparison`, `listicle`, `story`, `myth`, `promo`, `motivation`, `quote`) or with `--genre`. The 10 story beats are woven into **15+ shots of 4 s (60 s minimum)**; each shot carries its own palette, backdrop, camera move, gesture and expression, and a repeated beat rotates its look so the same beat never comes back identical.

You get:

1. **Section 1 — Viral hooks & titles**
2. **Section 2 — Voiceover script** in the video's language (English by default; Hindi when asked) with timestamps
3. **Section 3 — Scene-by-scene 2D prompt sheet** (15+ scenes, each with an `L1`–`L12` layer stack, art-directed by the chosen style)
4. **Section 4 — Shorts tags & hashtags** (EN + HI)
5. **A rendered `video.mp4`** — 1080×1920, 30 fps, **60 s or longer**, H.264, **English subtitles**, seamless loop, with **Kitten TTS voiceover + lo-fi music + SFX**
6. **Optional dual-audio** — `--dual-audio` adds `video_dual_audio.mkv` with two selectable tracks tagged `eng` and `hin`

## Visual styles

One style per video, chosen with `--style`. A style is a treatment, not a filter: it fixes the paper, the ink, the palette family, the backdrops the world may use, the art direction in the prompt sheet, and the voice of the captions.

| `--style` | Look | Captions |
|---|---|---|
| `anime` *(default)* | the house 90s cel-anime look | bold Arial, white + mint/pastel-yellow |
| `inkwash` | sumi-e on rice paper, cool ink, deep falloff | serif, dark indigo ink |
| `ukiyoe` | Edo woodblock: washi, indigo, vermilion plate | serif, dark indigo, vermilion highlights |
| `riso` | two-ink risograph, halftone, misregistration | heavy sans, misregistered pink/cyan |
| `blueprint` | engineering blueprint, drafting grid | monospace, white on blue |
| `newsprint` | cheap stock, black halftone, red plate drift | serif, white on newsprint |

The print treatment is drawn in two passes — paper and ink **under** the cast so the world reads as a print, plate drift and ink bleed **over** it — so Aryan and Meera keep their locked colours in every style. These six channel styles from the **Lemo-Opuscar** library (~100 film styles, installed separately); `createv/references/style-library.md` maps common asks to a preset, shows where the library lives, and documents how to add a preset for a look that is not shipped.

## The locked cast

Both characters are SVG components rendered frame by frame — they are never redrawn per scene, so they stay identical across every genre, palette and backdrop.

| Character | Entry point | Design |
|---|---|---|
| **Aryan** (host) | `template/assets/HeroCharacter.tsx` | Young Indian anime guy (22), messy jet-black hair with soft brown highlights, thin round silver glasses, oversized sage-green utility jacket over a black crew-neck tee, warm white ceramic chai cup |
| **Meera** | `template/assets/Meera.tsx` | Young Indian anime girl (21), shoulder-length dark wavy hair with a pastel yellow hairclip, expressive dark brown eyes, cream-and-lavender cardigan over a white top |

Non-negotiable motion rules:

- **No static poses** — breathing, weight shift, body sway, plus at least one of walk-in/out, head turn, lean-in, hand gesture, comedic bounce.
- **Lip/jaw sync** on the speaker's line, blinking on both characters (offset so they never sync), glasses glint on Aryan.
- **Secondary physics** — hair strands, jacket/cardigan hems and sleeves sway; chai steam curls; sweat-drops fly on panic; sparkles twinkle on wins.
- **Genre-appropriate 2D VFX** — speed lines, dark comedic aura, sunbeams, chibi burst, impact flash.
- **Dynamic world** — palette, backdrop, camera move and lighting change per beat while the cast design stays fixed.
- **Every shot performs** — the arm swings from rest into the gesture (anticipation → overshoot → settle), the body hops and squashes on the hit, the head turns to whoever is speaking; a shot over ~3.3 s gets a second, smaller beat so no pose is ever held still.
- **The camera plays too** — every cut opens on a 5–6 frame whip pan, and the camera punches in (+4.5%) with a short impact shake on each beat's hit frame.
- **Some beats drop the cast on purpose** — a countdown, a bar chart or a "MYTH" stamp is composed as motion design (`KineticScene.tsx`) so the video changes texture; `--all-cast` keeps both characters in every shot.

## Quick start (use it directly)

```bash
git clone https://github.com/tukaam/2Dvideo-skill.git
cd 2Dvideo-skill

# 1. Node deps for the Remotion template (once)
cd createv/template && npm install && cd ../..

# 2. Python deps for the voiceover + audio mix (once, optional but recommended)
python -m pip install -r requirements.txt
python -m pip install --no-deps "kittenml==0.9.9"

# 3. Make one video: 60 s minimum, English subtitles, English voiceover
node createv/scripts/createv.mjs "Hard work is overrated when you ignore tools that already exist..." --out ./out/demo --render
```

Output: `out/demo/video.mp4` (1080×1920, 30 fps, ≥60 s, H.264 + AAC) plus
`out/demo/content/` with the script, the timed scene sheet and the layer stack for
every shot.

## CLI (works standalone)

```bash
# generate the project + content files
node createv/scripts/createv.mjs "Hard work is overrated when you ignore tools that already exist..."

# generate + render a look-proof still
node createv/scripts/createv.mjs "your topic" --out ./out/demo --still --frame 45

# full MP4 with English voiceover (default) — 60 s
node createv/scripts/createv.mjs "your topic" --out ./out/demo --render

# longer cut with the cast drawn on twos (TV-anime look)
node createv/scripts/createv.mjs "your topic" --out ./out/demo --seconds 90 --anim twos --render

# keep Aryan and Meera in every single shot (no graphic-only beats)
node createv/scripts/createv.mjs "your topic" --out ./out/demo --all-cast --render

# same video but Hindi voiceover (subtitles stay English)
node createv/scripts/createv.mjs "your topic in Hindi" --out ./out/demo --render

# pick a visual style (anime | inkwash | ukiyoe | riso | blueprint | newsprint)
node createv/scripts/createv.mjs "your topic" --out ./out/demo --style ukiyoe --render

# fast draft (first 3 seconds only)
node createv/scripts/createv.mjs "your topic" --out ./out/demo --render --frames 0-90
```

Flags: `--out <dir>`, `--render`, `--still`, `--frame <n>`, `--frames <a-b>`, `--seconds <n>` (minimum length, default 60; 4 s shots so 60 s = 15 shots, 90 s = 22), `--anim smooth|twos|threes|auto` (drawing rate for the cast), `--genre <name>`, `--theme <warm|cool|neon|calm|editorial>`, `--palette <key>`, `--backdrop <studio|room|city|transit|rooftop|space|grid|paper>`, `--style <id>` (visual style preset; alias or Lemo-Opuscar slug also accepted), `--lang en|hi`, `--tts auto|kitten|sapi`, `--dual-audio`, `--fps 30`, `--width 1080`, `--height 1920`, `--slug <name>`.

## Install

```bash
git clone https://github.com/tukaam/2Dvideo-skill.git
cd 2Dvideo-skill
```

Then copy the skill into your global agent skills directory.

**PowerShell (Windows)**
```powershell
./install.ps1                 # copies the skill + installs the Kitten TTS voice engine
./install.ps1 -SkipTTS        # only copy the skill files
```

**Bash (macOS / Linux)**
```bash
./install.sh                  # copies the skill + installs the Kitten TTS voice engine
./install.sh --skip-tts       # only copy the skill files
```

Both installers copy `createv/` into `~/.agents/skills/createv/`, then run the skill's own
`scripts/install_voice.ps1` / `install_voice.sh`, which:

1. `pip install kittenml soundfile` — pulls the dependency tree (PyTorch, Transformers, onnxruntime…)
2. `pip install --no-deps kittenml==0.9.9` — the first release that supports `kitten-tts-2-pico`
3. `pip install -r requirements.txt` — pins the verified versions (`misaki==0.7.4`, spacy, numpy, soundfile, num2words)
4. pre-downloads **`KittenML/kitten-tts-2-pico`** (~8 MB) and lists its voices

Total download is ~1 GB (PyTorch + Transformers). If Python/pip is unavailable the
install still succeeds and voiceovers fall back to Windows SAPI or music-only.

Manual:
```bash
cp -r createv ~/.agents/skills/createv
```

## What's inside

```
2Dvideo-skill/
├── README.md
├── LICENSE
├── .gitignore
├── requirements.txt            # Python deps (voiceover + audio mix)
├── install.ps1
├── install.sh
└── createv/                     # ← the installable skill
    ├── SKILL.md
    ├── references/
    │   ├── pipeline.md
    │   ├── cast-bible.md
    │   ├── animation-timing.md  # acting beat, smears, impact frames, layers
    │   ├── scene-sheet-template.md
    │   ├── style-library.md     # the 6 presets + the Lemo-Opuscar map
    │   └── qa-checklist.md
    ├── styles.mjs            # visual style presets (palettes, backdrops, art direction)
    ├── scripts/
    │   ├── createv.mjs         # scaffolder: genres, scenes, styles, layers, audio, mux, render
    │   ├── requirements.txt    # same pins, self-contained for an installed skill
    │   ├── kitten_tts.py       # Kitten TTS 2 Pico voiceovers (EN + HI)
    │   ├── install_voice.ps1   # installs kittenml + model (Windows)
    │   ├── install_voice.sh    # installs kittenml + model (macOS/Linux)
    │   ├── synth_sapi.ps1      # Windows SAPI fallback
    │   └── mix_audio.py        # music bed + SFX + line placement
    └── template/                # complete Remotion project (1080×1920, 30fps)
        ├── assets/
        │   ├── HeroCharacter.tsx  # locked Aryan host — imported by every composition
        │   └── Meera.tsx          # locked Meera
        ├── package.json
        ├── tsconfig.json
        ├── remotion.config.ts
        └── src/
            ├── theme.ts          # 14 palettes + 8 backdrops + layer/timing types
            ├── style.ts          # style skins: paper, ink, plate, caption voice
            ├── motion/
            │   ├── timing.ts     # acting beat, smears, impact gates, drawing rate
            │   └── motionContext.tsx  # holds the cast to twos/threes
            ├── components/
            │   ├── ChaiActor.tsx  # Aryan SVG: gestures, blink, lip sync, walk-in
            │   ├── Meera.tsx      # Meera SVG: gestures, blink, lip sync, sweat/sparkles
            │   ├── Backdrop.tsx   # animated scenery for every backdrop kind
            │   ├── Layers.tsx     # haze, atmosphere, foreground, bloom, grade, halation
            │   ├── StyleLayer.tsx  # style ground + finish passes (paper, ink, plate)
            │   ├── Motion.tsx     # entrances, smear, impact frame, trail, whip pan
            │   ├── Vfx.tsx        # speed lines, aura, sunbeams, sparkles, chibi burst
            │   └── KineticCaption.tsx
            └── …
```

## Requirements

- Node.js ≥ 18
- Internet on first render (Remotion downloads its Chrome Headless Shell ~130 MB)
- Approved `esbuild` postinstall (if npm blocks it: `node node_modules/esbuild/install.js`)
- **Python 3.10+** — `pip install -r requirements.txt`, then `pip install "kittenml==0.9.9" --no-deps`
  and the `KittenML/kitten-tts-2-pico` model (~8 MB, auto-downloaded). `./install.ps1` / `./install.sh` does this for you.
  The pins live in [`requirements.txt`](requirements.txt) (and `createv/scripts/requirements.txt` for an installed copy).
- **Audio mixing**: `ffmpeg` on PATH (or Remotion's bundled ffmpeg) + `numpy`.
- Optional fallback: Windows SAPI voices (built into Windows 10/11) if `kittenml` is missing.

## Voiceovers — Kitten TTS 2 Pico

[`KittenML/kitten-tts-2-pico`](https://huggingface.co/KittenML/kitten-tts-2-pico) is a 7.2M-parameter-per-language TTS model (24 kHz, int8 ONNX ≈ 8 MB, runs on CPU, Apache-2.0). It speaks 8 languages including **Hindi natively** (voices `Priya` / `Arjun`), so Hindi videos no longer use transliteration.

| Speaker | English voice | Hindi voice |
|---|---|---|
| Meera | `Eleanor` | `Priya` |
| Aryan | `Otis` | `Arjun` |

Voices are chosen by speaker; `speed` is nudged slightly up for Meera and down for Aryan.

**Language rule**
- Voiceover defaults to **English**.
- If the prompt names a language (`in Hindi`, `hindi mein`, `हिंदी में`) or you pass `--lang hi`, the voiceover is **Hindi**.
- **Subtitles are always English**, in every video, regardless of the audio language.

Engine order: `kittenml` → Windows SAPI → music-only (each fallback is logged). Force one with `--tts kitten` or `--tts sapi`.

Outputs:

```
out/video.mp4                 → video + voiceover in the requested language
out/video_dual_audio.mkv      → only with --dual-audio (eng + hin tracks)
```

## Verification

The skill includes a QA gate (`references/qa-checklist.md`). A rendered output is only "done" when:
MP4 exists · 1080×1920 · 30 fps · **60 s or longer** · **English subtitles in every scene** · locked character designs · motion visible in every scene · palette/backdrop changes between scenes · acting beat in every shot (anticipation → overshoot → settle) · any smear or impact frame lasts 1–2 frames only · hook in first 3 s · loop matches frame 0 · audio non-silent in the requested language · deterministic render.

The gate is not a formality: extract the frames (impact frame, whip-in head, mid-shot, loop seam) and look at them. A video only counts as delivered once the frames match this list.

## Craft credits

The timing rules in `createv/references/animation-timing.md` were read from the open
motion-graphics community, not invented here. None of these are runtime
dependencies — this repo ships its own implementations:

- `remotion-dev/skills` — frame-driven motion rules (no linear interpolation,
  stagger, exits faster than entrances, layer stack, verify by inspecting frames).
- `iart-ai/motion-skills` / `iart-ai/motion-design-skills` — the deliver-and-verify
  loop (render → freeze frames → inspect → fix → re-render).
- `seanwinslow28/code-brain` → `2d-animation-principles` — the acting-beat pattern,
  the 24 fps duration table, and the smear taxonomy (including "a smear held longer
  than 1–2 frames looks like a mutation").
- `tinyfly` cartoon-acting docs and `canmom.art/animation/smears` — anticipation,
  overshoot/settle, overlap, moving holds, drawing on twos, smear/impact frames.

## License

MIT — see `LICENSE`.
