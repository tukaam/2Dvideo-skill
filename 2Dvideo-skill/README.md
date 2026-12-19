<div align="center">

# /createv

**One line in. A 60-second animated Short out.**

An agent skill that turns any topic, quote, story, explainer, myth, listicle, comparison or promo line into a finished **vertical 9:16 animated video** for YouTube Shorts, Instagram Reels and TikTok — **60 seconds or longer**, **English subtitles on screen**, voiceover in English by default (Hindi when asked), starring the recurring hosts **Aryan & Meera** (house looks by default, restylable per video).

[![skills](https://img.shields.io/badge/skills-15-6C5CE7?style=flat-square)](#named-skills)
[![format](https://img.shields.io/badge/format-1080x1920_%C2%B7_30_fps-0B7285?style=flat-square)](#cli-reference)
[![length](https://img.shields.io/badge/length-60_s_min-2B8A3E?style=flat-square)](#how-it-works)
[![looks](https://img.shields.io/badge/looks-6_presets-E8590C?style=flat-square)](#visual-styles)
[![cast](https://img.shields.io/badge/cast-restylable_per_video-D6336C?style=flat-square)](#the-cast)
[![genres](https://img.shields.io/badge/story_shapes-8-D6336C?style=flat-square)](#named-skills)
[![voice](https://img.shields.io/badge/voice-Kitten_TTS_2_Pico-7048E8?style=flat-square)](#voiceovers)
[![license](https://img.shields.io/badge/license-MIT-495057?style=flat-square)](#license)

[Quick start](#quick-start) · [Named skills](#named-skills) · [Visual styles](#visual-styles) · [Cast](#the-cast) · [CLI](#cli-reference) · [Install](#install) · [How it works](#how-it-works) · [Testing](#verification--testing)

</div>

![One topic, six looks — anime, inkwash, ukiyo-e, riso, blueprint, newsprint](docs/previews/hero.jpg)

<p align="center"><sub><b>One topic, six looks</b> — anime · inkwash · ukiyo-e · risograph · blueprint · newsprint. Same cast, six different worlds.</sub></p>

---

`/createv` is the **video factory**: you give it a single quoted line, and it supplies everything else — story shape, hook, script, a 15+ shot storyboard (4 s shots, 60 s minimum), the cast look, anime timing, a layered 2D enhancement stack, kinetic captions, voiceover, music bed, render and QA.

It is **not tied to one script shape**. The prompt is auto-detected into one of 8 story genres (`explainer`, `comparison`, `listicle`, `story`, `myth`, `promo`, `motivation`, `quote`) or pinned with `--genre`.

It is **not tied to one look**. Six visual style presets ship — `anime` (default), `inkwash`, `ukiyoe`, `riso`, `blueprint`, `newsprint` — channelling styles from the [Lemo-Opuscar](#visual-styles) library (~100 film styles). A style is a treatment, not a filter: it sets the stock, the ink, the plate, the frame furniture, the palette family, the backdrops, the art direction in the prompt sheet and the caption voice — while the cast keeps its own colours in every style.

It is **not tied to one cast design**. Aryan and Meera are recurring roles; each video can restyle either host from a plain-English description (`--cast-aryan "silver messy hair, square glasses, red hoodie, blue jeans, no cup"`). With no description the house looks below are used.

And it is **easy to enter**: besides the main `createv` skill there are **14 named preset skills** (`createv-ukiyoe`, `createv-myth`, `createv-promo`, …) that each pin one look or one story shape.

### What you get

1. **Viral hooks & titles** (EN + HI)
2. **Voiceover script** in the video's language with timestamps
3. **Scene-by-scene 2D prompt sheet** (15+ shots, each with an `L1`–`L12` layer stack, `L2 CAST` descriptor, palette, backdrop, timing and negative prompt)
4. **Shorts tags & hashtags** (EN + HI)
5. **A rendered `video.mp4`** — 1080×1920, 30 fps, 60 s+, H.264 + AAC, English subtitles burned in, loop-ready, with Kitten TTS voiceover + lo-fi music + SFX
6. **Optional dual-audio** — `--dual-audio` adds `video_dual_audio.mkv` with `eng` and `hin` tracks

---

## Quick start

### 1. Install

```bash
git clone https://github.com/tukaam/2Dvideo-skill.git
cd 2Dvideo-skill
```

**Windows (PowerShell)**
```powershell
./install.ps1            # copies all 15 skills + installs the Kitten TTS voice engine
./install.ps1 -SkipTTS   # skills only
```

**macOS / Linux**
```bash
./install.sh             # copies all 15 skills + installs the Kitten TTS voice engine
./install.sh --skip-tts  # skills only
```

Both installers put `createv/` at `~/.agents/skills/createv/` and every named preset at `~/.agents/skills/createv-*/`.

### 2. Check the machine

```bash
node "$HOME/.agents/skills/createv/scripts/doctor.mjs"
```

`READY` means go. `NOT READY` prints the exact fix beside each failing row. Optional upgrades (Kitten TTS, node_modules, the Lemo-Opuscar library) show as `•`, not as failures.

### 3. Make a video

In any agent that has the skill installed:

```
/createv "Hard work is overrated when you ignore tools that already exist..."
/createv-ukiyoe "The myth of 10,000 hours"
/createv-myth "The truth about morning routines"
/createv-promo "Launch promo for my new chai brand"
/createv-riso "5 habits that quietly kill your focus" --cast-meera "pink bob, headphones, green cardigan"
```

…or from a terminal, with no agent involved:

```bash
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "Hard work is overrated when you ignore tools that already exist..." --render
```

Output: `./out/<slug>/out/video.mp4` plus `./out/<slug>/content/` with the script, timed scene sheet, timeline, `cast.json` and layer stack for every shot. The first run installs the Remotion dependencies in the generated project automatically.

> **For agents:** `createv/SKILL.md` opens with a 5-step **Agent quick start** — health check → pick a preset → one command → verify frames → report. The full phase detail follows below it.

---

## Named skills

Fifteen skills install together. The main skill runs the whole pipeline; each named preset is a thin `SKILL.md` that loads it and pins **one flag**.

| Skill | Pins | Use it for |
|---|---|---|
| `createv` | — | Any topic, any look, any genre — the full factory and pipeline |
| `createv-anime` | `--style anime` | The house look: 90s TV-anime cel, clean lineart, warm rim light |
| `createv-inkwash` | `--style inkwash` | Sumi-e on rice paper — bamboos, ink mountains, red seal; quotes, reflections, calm stories |
| `createv-ukiyoe` | `--style ukiyoe` | Edo woodblock — washi, indigo band, vermilion sun, waves; heritage, history, old wisdom |
| `createv-riso` | `--style riso` | Two-ink risograph — pink + teal halftone plates, misregistration, crop marks; launches, listicles, loud poster energy |
| `createv-blueprint` | `--style blueprint` | Engineering drafting sheet — grid, gear callout, title block; technical how-it-works, systems |
| `createv-newsprint` | `--style newsprint` | Newsprint dossier — masthead, halftone, red stamp, folded corner; exposes, myth-busting, "the truth about…" |
| `createv-explainer` | `--genre explainer` | How something works, step by step |
| `createv-comparison` | `--genre comparison` | A vs B — old way vs the fix |
| `createv-listicle` | `--genre listicle` | "5 ways…", "3 tips…", "mistakes…" |
| `createv-story` | `--genre story` | Personal or brand story with a turn |
| `createv-myth` | `--genre myth` | Correct a popular belief (MYTH → TRUTH) |
| `createv-promo` | `--genre promo` | Product, app or brand launch |
| `createv-motivation` | `--genre motivation` | Discipline and mindset with a concrete fix |
| `createv-quote` | `--genre quote` | Unpack one line over 60 seconds |

**How presets stay in sync.** Their `SKILL.md` files under `subskills/` are generated: style presets read their palettes, backdrops, art direction and avoid-list from `createv/styles.mjs`; genre presets read their beat names from the generator's `GENRES` table; copy and examples come from `tools/subskills.mjs`. After editing the catalog run:

```bash
node tools/build-subskills.mjs           # regenerate subskills/
node tools/build-subskills.mjs --check   # CI check: fails when files are stale
```

The self-test scaffolds a project from every preset's documented command and asserts it routes to the right style, genre and 60 s+ plan.

---

## Visual styles

One style per video, chosen with `--style` (id, Lemo-Opuscar slug or alias). The same script and the same cast, six treatments. Each card shows the preview frame shipped in `docs/previews/` (rendered from the final template at the hook beat, frame 40 — ukiyo-e at frame 130 of a myth short — with the house cast) and what the preset actually draws.

### `anime` — 2D anime (default) · Lemo-Opuscar `cel-anime-80s`

<img src="docs/previews/anime.jpg" width="220" align="right" alt="anime preview">

- **What it is:** the house look — 90s TV-anime cel with clean lineart, flat two-tone shading, warm rim light and Shinkai-style soft bloom over the scene's own backdrop.
- **What changes in the frame:** nothing printed; the backdrop (room, city, rooftop, studio, transit, grid, paper, space) is drawn straight, with the full lens stack — depth haze, atmosphere, foreground bokeh, bloom, colour grade, halation and film grain.
- **Palettes:** `candy` · `cafe` · `sunset` · `pastel` · `sand` · `forest` · `midnight` · `cyber` · `monsoon` · `mono` — any of the 10 mood palettes, any of the 8 backdrops.
- **Captions:** bold Arial, white with mint-cyan (Aryan) / pastel-yellow (Meera) highlights, on a soft ink scrim.
- **Best for:** any topic, every genre. Highest contrast on mobile and the fastest look to read at a glance.
- **Aliases:** `cel`, `house`, `default`.

<br clear="right"/>

### `inkwash` — Ink wash (sumi-e) · Lemo-Opuscar `ink-wash`

<img src="docs/previews/inkwash.jpg" width="220" align="right" alt="inkwash preview">

- **What it is:** sumi-e on rice paper — soft wet edges, wide empty space, one red accent seal.
- **What changes in the frame:** the world is drawn on a cream rice-paper stock (warm wash, fibre grain, deckle edge) with soft grey ink-wash mountain bands, dry-brush strokes and ink splatter low in the frame, bamboo stalks swaying in from the top-left, a red hanko seal top-right and a thin ink margin line fixed to the screen. The cast sits *on* the sheet; the lens bloom/grade/vignette glow/halation are skipped and haze, sunbeams and foreground are toned down so the frame reads as printed paper.
- **Palettes:** `ricepaper` · `inkMist` · `washi`. Backdrops: `paper` · `rooftop` · `city` · `room` (the `paper` backdrop becomes a plain wash — no notebook rules or doodles).
- **Captions:** serif, dark indigo ink printed on the paper with no scrim; Aryan teal, Meera burnt-orange.
- **Best for:** calm, reflective or philosophical lines — quotes, lessons, slow-burn stories, motivation. Write the topic as one clean sentence.
- **Aliases:** `ink`, `sumi`, `sumi-e`, `wash`.

<br clear="right"/>

### `ukiyoe` — Ukiyo-e woodblock · Lemo-Opuscar `ukiyoe`

<img src="docs/previews/ukiyoe.jpg" width="220" align="right" alt="ukiyoe preview">

- **What it is:** an Edo woodblock print — flat planes of indigo, vermilion and cream, a carved outline and washi grain.
- **What changes in the frame:** ochre washi stock with woodgrain; an indigo *bokashi* gradient band across the top; a vermilion sun disc with a halo ring; cream *kasumi* cloud bars and indigo-grey mist bars drifting across the mid-frame; a seigaiha wave band along the bottom; and, fixed to the screen outside the camera move, a carved indigo + vermilion border with corner lozenges and a vertical cartouche with 印 at the top-left.
- **Palettes:** `washi` · `sand` · `sunset`. Backdrops: `rooftop` · `city` · `paper` · `studio`.
- **Captions:** serif, dark indigo ink printed on the washi (no scrim) with vermilion highlights.
- **Best for:** heritage, history, tradition and old-wisdom stories; a striking look for myth-busting and timeless lessons. Keep the topic punchy — four to ten words.
- **Aliases:** `ukiyo-e`, `woodblock`, `edo`, `hokusai`.

<br clear="right"/>

### `riso` — Risograph print · Lemo-Opuscar `risograph`

<img src="docs/previews/riso.jpg" width="220" align="right" alt="riso preview">

- **What it is:** a two-ink risograph — fluorescent pink and teal inks, visible misregistration, paper tooth.
- **What changes in the frame:** bright pink and teal flat colour fields with a paper-tooth grain; two halftone dot plates (pink and teal) offset from each other and jittering a pixel or two every frame like a real drum misregistration; fixed crop marks and registration circles in the corners and a four-colour ink bar along the top edge.
- **Palettes:** `risoInk` · `risoPop` · `candy`. Backdrops: `studio` · `grid` · `paper` · `city`.
- **Captions:** heavy sans, dark navy printed on the stock with a misregistered pink/cyan ink offset.
- **Best for:** youthful, loud, design-led topics — launches, listicles, hot takes, comparisons, creator-economy content. Short, punchy sentences read best.
- **Aliases:** `risograph`, `riso-print`, `print`.

<br clear="right"/>

### `blueprint` — Blueprint / CAD · Lemo-Opuscar `blueprint`

<img src="docs/previews/blueprint.jpg" width="220" align="right" alt="blueprint preview">

- **What it is:** an engineering blueprint — cyan grid, white linework, callouts and a title block.
- **What changes in the frame:** **every shot becomes a drafting sheet** (the backdrop is replaced by a deep blue gradient with a cyan glow, concentric rings and a crosshair); a minor + major drafting grid; an isometric wireframe cube top-left; a rotating gear callout top-right with dimension labels (`Ø 240 / R 86`, `SECTION A-A`); dimension lines (`1920`, `1080`, `DATUM B`); a plotter scan line sweeping the sheet; and, fixed to the screen, sheet-border corner ticks, a title block (`DWG NO. CV-01 · REV A`, `SCALE 1:1`, `SHEET 1080×1920`, `PROJECT: CREATEV / 2D FILM`) and a rotated sheet index running down the right edge.
- **Palettes:** `draft` · `midnight` · `mono`. Backdrops: `grid` · `studio` · `space` (all rendered as the sheet).
- **Captions:** monospace, white on a blue-print scrim, cyan + amber highlights.
- **Best for:** technical and systems topics — how-it-works, architecture, productivity systems, study plans, product breakdowns, technical A/B comparisons.
- **Aliases:** `cad`, `drafting`, `schematic`, `plan`.

<br clear="right"/>

### `newsprint` — Newsprint / dossier · Lemo-Opuscar `halftone-dossier`

<img src="docs/previews/newsprint.jpg" width="220" align="right" alt="newsprint preview">

- **What it is:** cheap newsprint and a red editor's stamp — halftone, tight crops, headline serif.
- **What changes in the frame:** aged newsprint stock (beige→tan, vignette, foxing spots and a faint coffee ring); a black halftone dot screen and a sepia duotone; fixed to the screen, a masthead across the top (`VOL. I · NO. 01` — **THE DAILY BRIEF** — `PRICE: FREE`, between thick and thin rules), column rules, a red `DOSSIER ★ VERIFIED ★` round stamp top-right, a folded page corner bottom-right and a press-sheet edge.
- **Palettes:** `press` · `paperAge` · `sand` (all light stock — the grade is noir). Backdrops: `paper` · `city` · `studio` · `room`.
- **Captions:** serif, dark ink printed on the newsprint (no scrim), teal + burnt-orange accents.
- **Best for:** exposes, myth-busting and headline journalism — "the truth about…", "why X is a lie", corrections of common advice. Pairs best with `--genre myth`.
- **Aliases:** `news`, `dossier`, `halftone`, `newspaper`.

<br clear="right"/>

### How a style is built (three passes)

- **Ground** (`StyleLayer` `variant="ground"`) sits **under the cast**, over the backdrop: paper stock, ink duotone, second plate, halftone dots, cloud bars, waves, the blueprint sheet. The *world* is the print.
- **Finish** (`variant="finish"`) sits **over the cast**, inside the camera: plate drift, light overprint, ink edge, grain, vignette. It never tints the cast — a red hoodie stays red on rice paper and on newsprint.
- **Frame** (`variant="frame"`) is fixed to the screen outside the whip pan and camera move — mastheads, borders, cartouches, crop marks and title blocks that would otherwise be cropped by the camera push-in.
- **Print stock** (`lightCaption: true` for inkwash, ukiyoe, riso, newsprint) skips the lens stack (bloom, grade, vignette glow, halation), drops the caption scrim and tones down haze/sunbeams/foreground, so the sheet reads as printed paper. `blueprint` swaps every backdrop for `BlueprintSheet`.

`createv/references/style-library.md` has the full per-preset breakdown, maps common asks to a preset, shows where the optional Lemo-Opuscar library lives, and documents how to add a preset for a look that is not shipped.

---

## The cast

Aryan and Meera are recurring **roles** — SVG components rendered frame by frame, never redrawn per scene — whose look is chosen per video. The host wrapper `assets/HeroCharacter.tsx` (Aryan) and `assets/Meera.tsx` (Meera) are still imported by every composition; they read the look from the generated `src/castConfig.ts`.

| Character | Entry point | House look (used when no cast flag is passed) |
|---|---|---|
| **Aryan** (host) | `template/assets/HeroCharacter.tsx` | Young Indian anime guy (22), fair skin, messy jet-black hair with soft brown highlights, thin round silver glasses, sage-green oversized utility jacket over a jet-black top, warm white ceramic chai cup |
| **Meera** | `template/assets/Meera.tsx` | Young Indian anime girl (21), fair skin, shoulder-length wavy dark-brown hair, no glasses, cream-and-lavender oversized open cardigan over a white top, pastel-yellow hairclip, empty-handed |

### Restyle the cast per video

```bash
# one host at a time, plain English
--cast-aryan "silver messy hair, square glasses, red hoodie, blue jeans, no cup"
--cast-meera "pink bob, green cardigan, round glasses, holding a book, fair skin, headphones"

# both in one flag
--cast "Aryan: spiky brown hair, navy kurta, square glasses; Meera: long black hair, teal kurti, bow"

# any field, via JSON
--cast-file ./my-cast.json      # { "aryan": { "hair": "#7a4a2a", "outfit": "shirt", ... }, "meera": { ... } }
```

- Flags **merge**: a description only changes the fields it mentions; everything else stays at the house look (or whatever the project already had).
- Re-running the same project **without** cast flags reuses `content/cast.json`, so the cast survives `--still` → `--render` re-runs and hand edits.
- The resolved look is written to `content/cast.json` + `src/castConfig.ts`; the generated `L2 CAST` prompt line and the `content/scene-sheet.md` / `content/script.md` headers print the **same** descriptor the renderer draws.
- Recognised words: colours (or `#hex`), `fair`/`wheatish`/`tan`/`dusky`/`deep` skin, hair styles (`messy`, `short`, `spiky`, `slick`, `bun` — `wavy`, `long`, `bob`, `ponytail`, `bun`), `no`/`round`/`square glasses`, outfits (`jacket`, `hoodie`, `shirt`, `kurta`, `tee`, `cardigan`, `sweater`, `kurti`, either role), inner top, `jeans`/trousers, accessories (`hairclip`, `bow`, `headband`, `cap`, `headphones`, `scarf`, `earrings`), props (`chai`, `coffee`, `phone`, `book`, `no cup` / `empty-handed`). Negations (`no`, `without`, `none`) apply to the following noun.
- Anything the parser cannot express goes into the JSON fields — `content/cast.json` is validated, derived shades (outfit light/dark/line, skin shade, hair light/dark) are filled in, and the next run rewrites `src/castConfig.ts`.

Full field list, examples and the vocabulary table: `createv/references/cast-bible.md`.

### Motion rules (non-negotiable)

- **No static poses** — breathing, weight shift and body sway, plus at least one of walk-in/out, head turn, lean-in, hand gesture, comedic bounce.
- **Every shot performs** — the arm swings from rest into the gesture with anticipation → overshoot → settle, the body hops and squashes on the hit, the head turns to whoever is addressed; shots longer than ~3.3 s get a second, smaller beat.
- **The camera acts too** — every cut opens on a 5–6 frame whip-in and leaves on a whip-out; the camera punches in (+4.5%, scaled by the beat's energy) with a 6-frame impact shake on the hit; shots longer than ~3 s get a mid-shot cut-in (+8.5% scale, sideways kick, covered by a 1-frame smear); a soft light sweep crosses the frame once per shot; shot sizes alternate between close roles (`hook`, `win`, `pause`, `truth`, `count`, `loop`) and wide roles (`scale`, `ask`, `cost`); a low handheld drift keeps every move off-axis.
- **Anime timing, not CSS easing** — a 1-frame smear on the fastest part of a move, a 1–2 frame impact frame on impact beats only. Never held longer.
- **Lip/jaw sync** on the speaker's line, offset blinking on both characters, glasses glint when the look has glasses.
- **Secondary physics** — hair strands, jacket/cardigan hems and sleeves sway; chai/coffee steam curls; sweat-drops fly on panic; sparkles twinkle on wins.
- **Some beats drop the cast on purpose** — a countdown, a bar chart or a "MYTH" stamp lands harder as pure motion design (`KineticScene.tsx`). `--all-cast` keeps both hosts in every shot.
- **No watermark, no brand tag** — the video carries only subtitles and the story.
- **Verify by looking** — extract frames (impact frame, whip-in head, mid-shot, loop seam) and open them before calling a video done.

---

## How it works

| Stage | What happens | Output |
|---|---|---|
| **0. Intake & spec** | Parse the prompt → pick genre + style (+ cast look); write a 5-line spec with success criteria | `spec.md` |
| **1. Hooks & script** | 5 hook options, English subtitle script, voiceover script in the requested language, hashtags; a fast comedy skit where Meera embodies the problem and Aryan lands the fix | `content/script.md` |
| **2. Scene sheet** | 10 story beats woven into **15+ shots of 4 s (60 s minimum)**; each shot gets palette, backdrop, camera move, gestures, expressions, SFX, timing sheet, the `L2 CAST` descriptor and the `L1`–`L12` layered prompt | `content/scene-sheet.md`, `content/timeline.json` |
| **3. Build & render** | Scaffold a Remotion project from `template/`, resolve the cast, build the voiceover + music bed, render 1080×1920 at 30 fps, mux the audio | `out/<slug>/out/video.mp4` |
| **4. Verify** | Run the QA gate: format, duration, English subtitles, cast matches the requested look, style treatment visible, motion in every shot, look changes, loop, audio levels — by inspecting real frames | QA report |
| **5. Deliver** | Package the video, script, scene sheet, timeline, thumbnail and an honest report | deliverable folder |

**Layer stack (every shot):** backdrop → style ground → depth haze → decor/VFX → cast → foreground bokeh → atmosphere → style finish → bloom → grade → vignette → halation → grain → captions → style frame.

**Shot budget:** 60 s minimum = 15 shots × 4 s = 1800 frames. `--seconds 90` → 23 shots = 92 s (2760 frames). Repeated beats rotate palette, backdrop and camera so the same beat never returns identical.

---

## CLI reference

Works standalone, no agent required:

```bash
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "<TOPIC>" [options]
# or from the repo: node createv/scripts/createv.mjs "<TOPIC>" [options]
```

| Flag | Default | What it does |
|---|---|---|
| `<TOPIC>` | *required* | The quoted topic, quote, story, myth, list or promo line |
| `--out <dir>` | `./out/<slug>` | Where the project + content are written |
| `--style <id\|slug\|alias>` | `anime` | Visual style preset (`anime`, `inkwash`, `ukiyoe`, `riso`, `blueprint`, `newsprint`) |
| `--genre <name>` | auto-detected | `explainer`, `comparison`, `listicle`, `story`, `myth`, `promo`, `motivation`, `quote` |
| `--cast-aryan "<text\|json>"` | house look | Restyle the host from a description (or JSON) |
| `--cast-meera "<text\|json>"` | house look | Restyle the co-host from a description (or JSON) |
| `--cast "Aryan: …; Meera: …"` | — | Restyle both hosts in one flag |
| `--cast-file <path>` | — | JSON overrides (`{ "aryan": {...}, "meera": {...} }`) for any field |
| `--seconds <n>` | `60` | Minimum length; shots are 4 s, so it rounds up (90 → 23 shots / 92 s) |
| `--anim <mode>` | `smooth` | Cast drawing rate: `smooth` (on ones), `twos`, `threes`, `auto` (per genre) |
| `--all-cast` | off | Keep Aryan and Meera in every shot (no graphic-only beats) |
| `--lang en\|hi` | auto | Voiceover language; auto-detected when the prompt says "in Hindi" etc. Subtitles stay English |
| `--tts auto\|kitten\|sapi` | `auto` | Voice engine (`kittenml` → Windows SAPI → music-only) |
| `--dual-audio` | off | Also write `video_dual_audio.mkv` with `eng` + `hin` tracks |
| `--theme <name>` | auto | Palette family: `warm`, `cool`, `neon`, `calm`, `editorial` |
| `--palette <key>` | style family | Force one palette for every shot |
| `--backdrop <key>` | style family | Force one backdrop: `studio`, `room`, `city`, `transit`, `rooftop`, `space`, `grid`, `paper` |
| `--render` | off | Render the full MP4 (60 s+). `--frames 0-90` limits it to a 3 s draft |
| `--still --frame <n>` | off | Render one look-proof PNG to `out/still.png` |
| `--no-audio` | off | Skip building the voiceover (fast scaffolds, tests) |
| `--no-install` | off | Never run `npm install` (CI, tests, or when `node_modules` already resolves) |
| `--fps`, `--width`, `--height` | `30`, `1080`, `1920` | Output format |
| `--slug <name>` | from topic | Project folder name |
| `--list-styles`, `--help` | — | Print the presets / the full usage and exit |

**Recipes**

```bash
# full 60 s Short, English voiceover + English subtitles
node createv/scripts/createv.mjs "Hard work is overrated when you ignore tools that already exist..." --render

# look proof first (one frame), then the full render
node createv/scripts/createv.mjs "your topic" --out ./out/demo --style ukiyoe --still --frame 45
node createv/scripts/createv.mjs "your topic" --out ./out/demo --style ukiyoe --render

# restyle the cast for this video — and re-run without the flags to keep the look
node createv/scripts/createv.mjs "your topic" --out ./out/demo --style riso \
  --cast-aryan "silver messy hair, square glasses, red hoodie, blue jeans, no cup" \
  --cast-meera "pink bob, green cardigan, round glasses, holding a book, headphones" --render

# 3-second draft
node createv/scripts/createv.mjs "your topic" --out ./out/demo --render --frames 0-90

# longer cut, cast drawn on twos
node createv/scripts/createv.mjs "your topic" --out ./out/demo --seconds 90 --anim twos --render

# Hindi voiceover — subtitles remain English
node createv/scripts/createv.mjs "your topic in Hindi" --out ./out/demo --render

# keep both hosts in every shot
node createv/scripts/createv.mjs "your topic" --out ./out/demo --all-cast --render
```

---

## Install

The installers (`install.ps1`, `install.sh`) are idempotent:

1. copy `createv/` → `~/.agents/skills/createv/`
2. copy every `subskills/createv-*/` → `~/.agents/skills/createv-*/` (stale presets from older installs are removed)
3. unless skipped, run the Kitten TTS voice installer (`scripts/install_voice.ps1` / `.sh`), which:
   - runs `pip install kittenml soundfile` and `pip install --no-deps "kittenml==0.9.9"`
   - runs `pip install -r requirements.txt` for the pinned mixer + phonemizer versions
   - pre-downloads **`KittenML/kitten-tts-2-pico`** (~8 MB) and lists its voices
4. print the `doctor.mjs` command to verify the install

Total voice-engine download is ~1 GB (PyTorch + Transformers). If Python/pip is unavailable the install still succeeds and voiceovers fall back to SAPI (Windows) or a music-only track.

Manual copy:

```bash
cp -r createv ~/.agents/skills/createv
cp -r subskills/createv-* ~/.agents/skills/
```

---

## Voiceovers — Kitten TTS 2 Pico

[`KittenML/kitten-tts-2-pico`](https://huggingface.co/KittenML/kitten-tts-2-pico) is a 7.2M-parameter-per-language TTS model (24 kHz, int8 ONNX ≈ 8 MB, CPU-only, Apache-2.0). It speaks 8 languages including **Hindi natively**, so Hindi videos are not transliterated.

| Speaker | English voice | Hindi voice |
|---|---|---|
| Meera | `Eleanor` | `Priya` |
| Aryan | `Otis` | `Arjun` |

- Voiceover defaults to **English**.
- If the prompt names a language (`in Hindi`, `hindi mein`, `हिंदी में`) or you pass `--lang hi`, the voiceover switches to **Hindi**.
- **Subtitles are always English**, in every video, regardless of the audio language.
- Engine order: `kittenml` → Windows SAPI → music-only; each fallback is logged. Force one with `--tts kitten|sapi`.

Outputs:

```
out/<slug>/out/video.mp4              video + voiceover in the requested language (tagged eng / hin)
out/<slug>/out/video_dual_audio.mkv   only with --dual-audio (eng + hin tracks)
out/<slug>/audio/en_track.wav         mixed voiceover + lo-fi bed + SFX (also hi_track.wav)
```

---

## Verification & testing

Three layers, from cheapest to slowest:

```bash
# 1. machine health — node, template, cast, styles, ffmpeg; upgrades reported, not fatal
node createv/scripts/doctor.mjs

# 2. generator contract — no render, seconds to run: shot counts, L1–L12 layer stack,
#    style families + aliases, cast presets (house, --cast-aryan/--cast-meera/--cast/--cast-file,
#    re-run reuse, L2 CAST), flags, explainer copy, every preset's routing, README previews
node createv/scripts/selftest.mjs

# 3. typecheck the template (and any generated project)
npx tsc --noEmit -p createv/template/tsconfig.json
```

…then the **QA gate** on the actual video (`createv/references/qa-checklist.md`). A rendered output only counts as done when the opened frames show:

MP4 exists · 1080×1920 · 30 fps · 60 s or longer · English subtitles in every scene · cast matches the requested look (house or `--cast-*`) · the style's ground, finish and fixed frame furniture visible · motion visible in every scene · palette/backdrop changes between scenes · acting beat in every shot · any smear or impact frame lasts 1–2 frames only · hook in the first 3 s · loop matches frame 0 · audio non-silent with the right language tag · deterministic render.

The QA gate is not a formality: extract the frames (impact frame, whip-in head, mid-shot, loop seam) and look at them.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Unknown --style "…"` | Use one of the six ids, slugs or aliases — `--list-styles` prints them |
| Cast description did not change anything | Use the words listed in `createv/references/cast-bible.md`, or write the fields in `content/cast.json` (or `--cast-file`) and re-run |
| `--cast-file not found` / `is not valid JSON` | Pass a path to a JSON file of overrides; the scaffolder exits with the reason |
| `Cannot find module 'remotion'` / `npx` error | Run `npm install` in the generated project folder; if esbuild is blocked, `node node_modules/esbuild/install.js` |
| Audio missing or "silent" | `node scripts/doctor.mjs`; install the voice engine with `scripts/install_voice.ps1` / `.sh`. The video still renders with a fallback track |
| `ffmpeg` / `ffprobe` not found | Install ffmpeg — `doctor.mjs` prints the command for your OS |
| Render fails with a temp-path error on Windows | Point `$env:TEMP` and `$env:TMP` at a folder inside the project, then render |
| `--genre` typo | It warns and auto-detects; pass one of the 8 genre names |
| A style keeps reusing a few palettes | Each preset has its own small palette family by design; force `--palette` / `--backdrop` only when you mean to leave it |

---

## Requirements

- **Node.js ≥ 18** (verified on Node 22)
- Internet on first render — Remotion downloads its Chrome Headless Shell (~130 MB)
- **ffmpeg + ffprobe** on PATH for the audio mux and QA probes
- **Python 3.10+** (optional but recommended) for the Kitten TTS voice engine — pinned in [`requirements.txt`](requirements.txt) and `createv/scripts/requirements.txt`
- Optional fallback: Windows SAPI voices (built into Windows 10/11)
- Optional: the [Lemo-Opuscar](createv/references/style-library.md) style library — the six built-in presets do not need it

---

## What's inside

```
2Dvideo-skill/
├── README.md
├── LICENSE
├── .gitignore
├── requirements.txt              # Python deps (voiceover + audio mix)
├── install.ps1                   # installs createv + all named presets (+ voice engine)
├── install.sh
├── docs/previews/                # README preview frames (hero strip + one per style)
├── tools/
│   ├── subskills.mjs             # catalog for the 14 named presets
│   └── build-subskills.mjs       # generates subskills/createv-*/SKILL.md (--check for CI)
├── subskills/                    # generated named preset skills
│   ├── createv-anime/SKILL.md
│   ├── createv-inkwash/SKILL.md
│   ├── createv-ukiyoe/SKILL.md
│   ├── createv-riso/SKILL.md
│   ├── createv-blueprint/SKILL.md
│   ├── createv-newsprint/SKILL.md
│   ├── createv-explainer/SKILL.md
│   ├── createv-comparison/SKILL.md
│   ├── createv-listicle/SKILL.md
│   ├── createv-story/SKILL.md
│   ├── createv-myth/SKILL.md
│   ├── createv-promo/SKILL.md
│   ├── createv-motivation/SKILL.md
│   └── createv-quote/SKILL.md
└── createv/                      # ← the installable main skill
    ├── SKILL.md                  # opens with the 5-step Agent quick start
    ├── styles.mjs                # visual style presets (palettes, backdrops, art direction)
    ├── references/
    │   ├── pipeline.md           # stage map, genres, named presets, layer stack
    │   ├── cast-bible.md         # customisable cast: defaults, flags, vocabulary, JSON fields, motion
    │   ├── animation-timing.md   # acting beat, smears, impact frames, camera, layers
    │   ├── scene-sheet-template.md
    │   ├── style-library.md      # the 6 presets, the Lemo-Opuscar map, adding a preset
    │   └── qa-checklist.md
    ├── scripts/
    │   ├── createv.mjs           # scaffolder: genres, scenes, styles, cast, layers, audio, mux, render
    │   ├── cast.mjs              # cast parser/resolver/describer + castConfig generator
    │   ├── doctor.mjs            # machine health check (READY / NOT READY)
    │   ├── selftest.mjs          # no-render contract tests for the generator
    │   ├── kitten_tts.py         # Kitten TTS 2 Pico voiceovers (EN + HI)
    │   ├── install_voice.ps1 / .sh
    │   ├── synth_sapi.ps1        # Windows SAPI fallback
    │   ├── mix_audio.py          # music bed + SFX + line placement
    │   └── requirements.txt      # same pins, self-contained for an installed skill
    └── template/                 # complete Remotion project (1080×1920, 30 fps)
        ├── assets/
        │   ├── HeroCharacter.tsx  # host entry — imported by every composition, reads CAST
        │   └── Meera.tsx          # Meera entry, reads CAST
        ├── package.json
        ├── tsconfig.json
        ├── remotion.config.ts
        └── src/
            ├── theme.ts          # 18 palettes (10 mood + 8 print stocks) + 8 backdrops
            ├── style.ts          # style skins: lightCaption, paper, duotone, halftone, grid, edge, caption voice
            ├── cast.ts           # cast schema + DEFAULT_CAST
            ├── castConfig.ts     # default house CAST (overwritten per project from content/cast.json)
            ├── motion/
            │   ├── timing.ts     # acting beat, smears, impact gates, drawing rate
            │   ├── performance.ts# shot performance: arm swing, hop, look-at, secondBeat, camera punch
            │   └── motionContext.tsx  # holds the cast to twos/threes
            ├── components/
            │   ├── ChaiActor.tsx  # Aryan SVG rig: hair/glasses/outfit/accessory/prop from CAST
            │   ├── Meera.tsx      # Meera SVG rig: same, wears any outfit from CAST
            │   ├── Backdrop.tsx   # animated scenery for every backdrop kind (+ style-aware, BlueprintSheet)
            │   ├── Layers.tsx     # haze, atmosphere, foreground, bloom, grade, halation
            │   ├── StyleLayer.tsx # style ground / finish / frame motifs (paper, ink, clouds, dots, grid, borders)
            │   ├── Motion.tsx     # entrances, smear, impact frame, trail, whip-in / whip-out
            │   ├── Vfx.tsx        # speed lines, aura, sunbeams, LightSweep, sparkles, chibi burst
            │   ├── BeatGraphics.tsx   # role-specific moving graphics behind the cast
            │   ├── KineticScene.tsx   # cast-free graphic beats (countdown, chart, stamp)
            │   └── KineticCaption.tsx
            ├── scenes/Scene.tsx   # compositor: backdrop → style ground → cast → layers → style finish/frame → captions
            └── …
```

---

## Craft credits

The timing rules in `createv/references/animation-timing.md` were read from the open motion-graphics community, not invented here. None of these are runtime dependencies — this repo ships its own implementations:

- `remotion-dev/skills` — frame-driven motion rules (no linear interpolation, stagger, exits faster than entrances, layer stack, verify by inspecting frames).
- `iart-ai/motion-skills` / `iart-ai/motion-design-skills` — the deliver-and-verify loop (render → freeze frames → inspect → fix → re-render).
- `seanwinslow28/code-brain` → `2d-animation-principles` — the acting-beat pattern, the 24 fps duration table, and the smear taxonomy (including "a smear held longer than 1–2 frames looks like a mutation").
- `tinyfly` cartoon-acting docs and `canmom.art/animation/smears` — anticipation, overshoot/settle, overlap, moving holds, drawing on twos, smear/impact frames.
- [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) — the style library the six look presets channel.

## License

MIT — see [`LICENSE`](LICENSE).

See [Social-edit workflow](SOCIAL-EDITS.md) for variable-length cuts, review exports, and the paperwork pilot.
