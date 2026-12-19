# Cast & voice guide (customisable Boy + Girl duo)

Aryan and Meera are recurring **roles**, not frozen designs. Every video gets its own
look for both hosts, set from a plain-English description at scaffold time. The default
house looks below are what you get when nobody describes a look — they are never
locked.

## Default house looks (used when no cast flags are passed)

| | **Aryan** (host) — calm strategist | **Meera** (co-host) — chaotic overthinker |
|---|---|---|
| **Visual** | Young Indian anime guy (22), fair skin, messy jet-black hair with soft brown highlights, thin round silver glasses, sage-green oversized utility jacket over a jet-black top, holding a warm white ceramic chai cup | Young Indian anime girl (21), fair skin, shoulder-length wavy dark-brown hair, no glasses, cream-and-lavender oversized open cardigan over a white top, pastel-yellow hairclip, empty-handed |
| **Runtime** | `template/assets/HeroCharacter.tsx` → `src/components/ChaiActor.tsx` | `template/assets/Meera.tsx` → `src/components/Meera.tsx` |
| **Voice (EN / HI)** | `Otis` / `Arjun` — smooth, witty, slightly sarcastic baritone | `Eleanor` / `Priya` — energetic, fast-talking mezzo-soprano |
| **Caption colour** | white + mint-cyan highlights (`#3dfff0`) | white + pastel-yellow/coral highlights (`#ffd27a`) |

Every composition still imports the host through `assets/HeroCharacter.tsx`; the
component reads its look from `src/castConfig.ts` (generated per project), so the same
rig draws whatever look the video was given.

## Restyling the cast (per video)

```bash
# one host at a time, plain English
node scripts/createv.mjs "<topic>" --cast-aryan "silver messy hair, square glasses, red hoodie, blue jeans, no cup"
node scripts/createv.mjs "<topic>" --cast-meera "pink bob, green cardigan, round glasses, holding a book, headphones"

# both in one flag
node scripts/createv.mjs "<topic>" --cast "Aryan: spiky brown hair, navy kurta, square glasses; Meera: long black hair, teal kurti, bow"

# or a JSON file of overrides (any subset of fields)
node scripts/createv.mjs "<topic>" --cast-file ./my-cast.json
```

- Flags **merge**: a description only changes the fields it mentions; everything else
  stays at the previous look (or the house default).
- Re-running the same project **without** cast flags reuses `content/cast.json`, so the
  cast survives `--still` → `--render` re-runs and any hand edits.
- The resolved look is written to `content/cast.json` and `src/castConfig.ts`; the
  generated `L2 CAST` prompt line, `content/scene-sheet.md` and `content/script.md`
  headers all print the **same** descriptor that the renderer draws.

### What the parser understands

| Field | Words / values |
|---|---|
| **Colours** | any colour word (red, navy, teal, sage, lavender, pastel pink, jet black, silver, blonde, …) or `#rrggbb`; a colour applies to the noun it sits next to ("red hoodie", "blue jeans", "silver hair") |
| **Skin** | `fair`, `wheatish`, `tan`, `dusky`, `deep` (+ optional `skin` / `complexion`); or a hex |
| **Hair style** | Aryan: `messy`, `short`, `spiky`, `slick`/`slicked`, `bun` · Meera: `wavy`/`curly`, `long`, `bob`/`chin-length`, `ponytail`, `bun` |
| **Glasses** | `no glasses` / `without glasses` (remove), `round glasses`, `square glasses` — frame colour follows a colour word ("black square glasses") |
| **Outfit** | `jacket`, `hoodie`, `shirt`, `kurta`, `tee`/`t-shirt`, `cardigan`, `sweater`, `kurti` (either role) — colour = body, a second colour + `over`/`under` = inner top |
| **Pants** | `jeans` (defaults to denim blue), `trousers`/`pants`, `chinos`, `slacks` + colour |
| **Accessory** | `hairclip`, `bow`, `headband`, `cap`/`hat`, `headphones`, `scarf`/`stole`/`dupatta`, `earrings`; `no hairclip` removes it |
| **Prop** | `chai`/`tea`/`cup`, `coffee`/`mug`, `phone`/`smartphone`, `book`/`notebook`/`diary`; `no cup`/`no book`/`empty-handed` removes it (`prop: "none"`) |

Negations (`no`, `without`, `none`, `not`, `remove`, `drop`) apply to the noun that
follows them, so `"no cup"` clears the chai cup without touching anything else.

### Full field list (`content/cast.json` / `--cast-file`)

```json
{
  "aryan": {
    "name": "Aryan", "age": "22",
    "skin": "#f3c9a6", "skinShade": "#e0a97e",
    "hair": "#23232c", "hairLight": "#6b5236", "hairDark": "#141419",
    "hairStyle": "messy",
    "eye": "#2b2b33",
    "glasses": "round", "glassesColor": "#cfd6dd",
    "outfit": "jacket", "outfitPrimary": "#8fbf8f", "outfitLight": "#8fbf8f",
    "outfitDark": "#4f7d52", "outfitLine": "#33512f",
    "inner": "#1b1b22", "pants": "#2b2b33", "shoes": "#15151b",
    "accessory": "none", "accessoryColor": "#ffd27a",
    "prop": "chai", "propColor": "#fffdf7"
  },
  "meera": { "…": "same fields" }
}
```

| Field | Values |
|---|---|
| `hairStyle` | Aryan: `messy` `short` `spiky` `slick` `bun` · Meera: `wavy` `long` `bob` `bun` `ponytail` |
| `glasses` | `none` `round` `square` |
| `outfit` | `jacket` `hoodie` `shirt` `kurta` `tee` `cardigan` `sweater` `kurti` |
| `accessory` | `none` `hairclip` `bow` `headband` `cap` `headphones` `scarf` `earrings` |
| `prop` | `none` `chai` `coffee` `phone` `book` |
| colours | any `#rrggbb`; `outfitLight` / `outfitDark` / `outfitLine` / `skinShade` / `hairLight` / `hairDark` are derived automatically from the main colour when you only set the primary |

Anything the parser cannot express (e.g. a two-tone hair gradient, a specific
eyewear shape) is set directly in `content/cast.json` and picked up on the next run:
the generator validates every field, fills derived shades, and rewrites
`src/castConfig.ts`.

### Cast in prompts

`L2 CAST` is no longer a fixed block — it is the resolved descriptor:

```
L2 CAST — Aryan: 22-year-old anime guy, fair skin, messy silver hair, thin square silver
glasses, red oversized utility jacket over a jet-black top, empty-handed. Meera: ...
```

- When a beat has no cast (`focus: "none"` → `KineticScene.tsx`) the line reads
  `L2 CAST — none this beat: no characters in frame, no faces, no hands.` `--all-cast`
  keeps both hosts in every shot.
- The cast keeps its own colours in every style preset; a style prints the world, not
  the cast. In print-stock styles captions switch to dark ink, but Aryan's and Meera's
  speaker highlight colours stay.

## Motion (both rigs)

Both components are SVG and fully frame-driven (no CSS animation, no random seeds):
breathing + sway, offset blink, head turns, jaw/lip movement while speaking, 7 hand
gestures (`idle`, `point`, `sip`, `wave`, `shrug`, `hold`, `think`), walk-in/out with
step bob, hair/hem sway, prop-specific secondary motion (chai/coffee steam, phone glow,
book pages), sweat-drops and sparkles. The scene passes `expression`, `gesture`,
`speaking`, `enter` and position; the artist never redraws the cast per scene.

Two things sit *around* the cast rather than inside it:

- **`src/motion/motionContext.tsx`** — the characters read `useSteppedFrame()` instead of
  `useCurrentFrame()`, so a scene can hold the whole cast to `--anim twos` (15
  drawings/s) or `threes` (10 drawings/s) without any character code changing.
- **`src/components/Motion.tsx`** — `Smear` stretches the cast for one frame on the
  fastest part of a move, `ImpactFrame` adds the 1–2 frame invert + focus-line
  punctuation, `WhipIn` / `WhipOut` pan the shot in and out over 5–6 frames, and
  `secondBeat` triggers a mid-shot cut-in. All of it is gated by `src/motion/timing.ts`,
  which also supplies the acting beat (anticipation → action → overshoot → settle) used
  per shot.

## Aesthetic (every scene)

90s retro anime + Makoto Shinkai lighting; crisp cel-shaded 2D lineart; soft volumetric
light beams; vibrant pastel/neon contrast; subtle film grain; expressive anime faces;
clean **9:16 vertical** framing. A style preset changes the world's paper, ink and
palette (see `style-library.md`), never the cast's own colours.

## Negative prompt (guardrails)

`no 3D CGI render, no photorealistic look, no distorted hands, no extra limbs, no blurry
lineart, no inconsistent character design, no watermark, no illegible text`
