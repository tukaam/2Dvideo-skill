# /createv — Topic → 2D Anime Short (English subtitles · language-aware voiceover)

**Repo:** <https://github.com/tukaam/2Dvideo-skill>

`/createv` is an agent skill that turns a single quoted topic, quote, story, explainer, myth, listicle, comparison or promo into a finished **vertical 9:16 anime-style short** for YouTube Shorts, Instagram Reels and TikTok — **English subtitles on screen, voiceover in the language you ask for (English by default)** — featuring the recurring locked cast **Aryan & Meera**, animated in every scene and placed in a palette/background that matches the script's mood.

Everything ships inside this repo: the skill instructions, the references, the scaffolder script, the TTS pipeline and a complete Remotion project template. No external skill packs are required.

## How it works

| Stage | What it does | Output |
|---|---|---|
| **1. Script** | Reads the prompt, picks a genre, and writes a 10-beat script: English subtitle lines plus the voiceover lines in the requested language | `content/script.md` |
| **2. Scene sheet** | Turns the script into 10 timed micro-scenes, each with its own palette, backdrop, camera move, gestures, expressions, SFX and prompt | `content/scene-sheet.md`, `content/timeline.json` |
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

Any input maps to a genre automatically (`explainer`, `comparison`, `listicle`, `story`, `myth`, `promo`, `motivation`, `quote`) or with `--genre`. Each of the 10 beats carries its own palette, backdrop, camera move, gesture and expression, so every video looks different while Aryan and Meera stay recognizably the same.

You get:

1. **Section 1 — Viral hooks & titles**
2. **Section 2 — Voiceover script** in the video's language (English by default; Hindi when asked) with timestamps
3. **Section 3 — Scene-by-scene 2D anime prompt sheet** (10 scenes)
4. **Section 4 — Shorts tags & hashtags** (EN + HI)
5. **A rendered `video.mp4`** — 1080×1920, 30 fps, ~40 s, H.264, **English subtitles**, seamless loop, with **Kitten TTS voiceover + lo-fi music + SFX**
6. **Optional dual-audio** — `--dual-audio` adds `video_dual_audio.mkv` with two selectable tracks tagged `eng` and `hin`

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

## CLI (works standalone)

```bash
# generate the project + content files
node createv/scripts/createv.mjs "Hard work is overrated when you ignore tools that already exist..."

# generate + render a look-proof still
node createv/scripts/createv.mjs "your topic" --out ./out/demo --still --frame 45

# full MP4 with English voiceover (default)
node createv/scripts/createv.mjs "your topic" --out ./out/demo --render

# same video but Hindi voiceover (subtitles stay English)
node createv/scripts/createv.mjs "your topic in Hindi" --out ./out/demo --render

# fast draft (first 3 seconds only)
node createv/scripts/createv.mjs "your topic" --out ./out/demo --render --frames 0-90
```

Flags: `--out <dir>`, `--render`, `--still`, `--frame <n>`, `--frames <a-b>`, `--genre <name>`, `--theme <warm|cool|neon|calm|editorial>`, `--palette <key>`, `--backdrop <studio|room|city|transit|rooftop|space|grid|paper>`, `--lang en|hi`, `--tts auto|kitten|sapi`, `--dual-audio`, `--fps 30`, `--width 1080`, `--height 1920`, `--slug <name>`.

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

1. `pip install kittenml soundfile`
2. `pip install --no-deps kittenml==0.9.9` — the first release that supports `kitten-tts-2-pico`
3. `pip install misaki num2words spacy` — English G2P deps missing from 0.9.9 metadata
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
├── install.ps1
├── install.sh
└── createv/                     # ← the installable skill
    ├── SKILL.md
    ├── references/
    │   ├── pipeline.md
    │   ├── cast-bible.md
    │   ├── scene-sheet-template.md
    │   └── qa-checklist.md
    ├── scripts/
    │   ├── createv.mjs         # scaffolder: genres, scenes, audio, mux, render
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
            ├── theme.ts          # 10 palettes + 8 backdrops + motion types
            ├── components/
            │   ├── ChaiActor.tsx  # Aryan SVG: gestures, blink, lip sync, walk-in
            │   ├── Meera.tsx      # Meera SVG: gestures, blink, lip sync, sweat/sparkles
            │   ├── Backdrop.tsx   # animated scenery for every backdrop kind
            │   ├── Vfx.tsx        # speed lines, aura, sunbeams, sparkles, chibi burst
            │   └── KineticCaption.tsx
            └── …
```

## Requirements

- Node.js ≥ 18
- Internet on first render (Remotion downloads its Chrome Headless Shell ~130 MB)
- Approved `esbuild` postinstall (if npm blocks it: `node node_modules/esbuild/install.js`)
- **Voice**: Python 3.10+ with `pip install kittenml soundfile`, and the `KittenML/kitten-tts-2-pico` model (~8 MB, auto-downloaded). `./install.ps1` / `./install.sh` does this for you.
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
MP4 exists · 1080×1920 · 30 fps · 35–40 s · **English subtitles in every scene** · locked character designs · motion visible in every scene · palette/backdrop changes between scenes · hook in first 3 s · loop matches frame 0 · audio non-silent in the requested language · deterministic render.

## License

MIT — see `LICENSE`.
