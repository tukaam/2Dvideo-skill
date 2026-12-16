# Visual styles — one video, one treatment

`/createv` renders the cast in **one style per video**. A style is not a filter: it
sets the stock the world is drawn on (paper, ink, grid, halftone), the plate and
frame furniture that surrounds the cast, the palette family the shots draw from, the
backdrops the world is allowed to stand in, the art direction line in the scene sheet,
and the voice of the captions.

```
/createv "why morning routines fail" --style ukiyoe
/createv "the myth of 10,000 hours" --style inkwash --seconds 75
/createv "how a car engine works" --style blueprint
/createv "5 habits that quietly kill your focus" --style riso --cast-meera "pink bob, headphones, green cardigan"
```

`--style` accepts the preset id, the upstream Lemo-Opuscar slug, or an alias
(`--style risograph`, `--style sumi-e`, `--style cad`, `--style news`).
`node scripts/createv.mjs --help` prints the current list. Unknown values exit
with the list instead of silently falling back — a wrong style is a wrong video.

## The six presets

| id | Lemo-Opuscar | What the frame looks like | Palettes | Captions |
|---|---|---|---|---|
| `anime` *(default)* | `cel-anime-80s` | House look: clean lineart, flat cel shading, soft bloom, sunlight and film grain over the scene's own backdrop — no print treatment | candy, cafe, sunset, pastel, sand, forest, midnight, cyber, monsoon, mono | bold Arial, white, mint-cyan / pastel-yellow highlights |
| `inkwash` | `ink-wash` | Cream rice paper with a faint deckle edge; wet grey ink-wash mountain bands, dry-brush strokes and ink splatter; swaying bamboo from the top-left; a red hanko seal top-right; a thin ink margin line | ricepaper, inkMist, washi | serif, dark indigo ink printed on the paper (no scrim), Aryan teal + Meera burnt-orange |
| `ukiyoe` | `ukiyoe` | Washi stock with woodgrain; indigo *bokashi* gradient band at the top, a vermilion sun disc, cream *kasumi* cloud bars, a seigaiha wave band along the bottom; a carved indigo + vermilion border and a vertical cartouche with 印 | washi, sand, sunset | serif, dark indigo ink with vermilion highlights (no scrim) |
| `riso` | `risograph` | Fluorescent pink and teal flat colour fields; two misregistered halftone dot plates that jitter a pixel or two every frame; crop marks, registration circles and a four-colour ink bar | risoInk, risoPop, candy | heavy sans, dark navy with a misregistered pink/cyan offset |
| `blueprint` | `blueprint` | Every backdrop becomes a drafting sheet: deep blue gradient with a cyan glow, minor + major drafting grid, isometric wireframe cube, rotating gear callout, dimension lines (`1920`, `1080`, `Ø 240 / R 86`), a plotter scan line, sheet border with corner ticks, title block (`DWG NO. CV-01 · REV A`, `SCALE 1:1`, `SHEET 1080×1920`, `PROJECT: CREATEV / 2D FILM`) and a rotated sheet index on the right edge | draft, midnight, mono | monospace, white on a blue-print scrim, cyan + amber |
| `newsprint` | `halftone-dossier` | Aged newsprint stock with foxing and a faint coffee ring; halftone dots and a sepia duotone; fixed masthead (`VOL. I · NO. 01` / `THE DAILY BRIEF` / `PRICE: FREE` between thick and thin rules), column rules, a red `DOSSIER ★ VERIFIED ★` round stamp, a folded corner and a press-sheet edge | press, paperAge, sand | serif, dark ink printed on the stock with Aryan teal + Meera burnt-orange accents |

The print stocks (`ricepaper`, `inkMist`, `washi`, `risoInk`, `risoPop`, `draft`, `press`,
`paperAge`) live in `template/src/theme.ts` next to the mood palettes. They are paper
and ink, not moods: the treatment only has to add tooth on top of a ground that already
reads.

## What a style changes

**Generator half — `styles.mjs`**

- `palettes` / `backdrops`: the shot rota is restricted to these, so a ukiyo-e
  video never drifts into a cyberpunk alley. Looks outside the family fall back to
  it; variety comes from the palette rotation, camera moves and the style's own
  frame furniture.
- `sheet` / `avoid`: the art-direction and negative lines in `content/scene-sheet.md`.
  `styledPrompt()` swaps the default "90s retro anime" tail for the style's line, so
  every shot prompt in the sheet matches the render.
- `grade`: forces the colour grade (`cool`, `warm`, `neon`, `noir`) for that style.
- The style is stamped at the top of `content/script.md`, `content/scene-sheet.md`
  and `src/scenesConfig.ts` (`STYLE`), plus L11/L12 in every prompt layer stack.

**Renderer half — `template/src/style.ts` + `components/StyleLayer.tsx` + `Backdrop.tsx`**

Every style is drawn in three passes:

- `variant="ground"` sits **under the cast**, over the backdrop: paper stock, ink
  duotone, second plate, halftone dots (inkwash, ukiyo-e, riso, newsprint) — all the
  print motifs that belong to the world. The *world* is the print.
- `variant="finish"` sits **over the cast**, inside the camera: plate drift, light
  overprint, grain, vignette and ink edge. The cast keeps its own colours — it is
  printed *into* the sheet, not painted over.
- `variant="frame"` is fixed to the screen outside the whip pan and camera move —
  the things that are physical on the sheet rather than in the scene: the ukiyo-e
  border + cartouche, riso crop marks + colour bar, the blueprint sheet border +
  title block + sheet index, the newsprint masthead + column rules + fold corner, the
  ink-wash margin line.

`blueprint` short-circuits `Backdrop`: every backdrop kind is drawn as a
`BlueprintSheet`, so a "city" or "room" shot is still a drafting sheet with a glowing
grid. In the other print styles `Paper` keeps the chosen palette as a plain wash with
the print stock laid over it, instead of drawing the anime notebook rules and doodles.
`anime` draws only the lens stack and the scene's own backdrop.

**Captions in style**

- `lightCaption: true` (ink wash, ukiyo-e, riso, newsprint) drops the caption scrim and
  the lens stack (bloom, grade, vignette glow, halation) and prints dark ink type on
  the sheet. White type over a cream woodblock would need a grey slab under it — that
  slab is the tell of a filter.
- `skin.scrim` is the ink colour for the remaining styles, so the gradient under
  the subtitles reads as an ink wash, not a grey rectangle.
- Character coding never changes: Aryan's highlight stays in the mint/teal family,
  Meera's in the warm family, in every preset.

**Cast in style**

The cast is restylable per video (`--cast-aryan "silver hair, red hoodie"`,
see `cast-bible.md`). Whatever look is chosen, the style still prints the world, not
the cast: a red hoodie stays red on rice paper and on newsprint.

## Named style skills

Every preset also ships as its own skill, installed beside `createv` as
`~/.agents/skills/createv-<id>/SKILL.md`:

| Style | Skill | Example |
|---|---|---|
| `anime` | `createv-anime` | `/createv-anime "The myth of 10,000 hours"` |
| `inkwash` | `createv-inkwash` | `/createv-inkwash "The quieter the mind, the clearer the move"` |
| `ukiyoe` | `createv-ukiyoe` | `/createv-ukiyoe "The myth of 10,000 hours"` |
| `riso` | `createv-riso` | `/createv-riso "5 habits that quietly kill your focus"` |
| `blueprint` | `createv-blueprint` | `/createv-blueprint "How the metro moves 100 people in one train"` |
| `newsprint` | `createv-newsprint` | `/createv-newsprint "Why your 8-hour study day is a lie"` |

Each preset skill is thin: it tells the agent to load `createv`, follow its
pipeline, and run `createv.mjs … --style <id>`. The files are generated from
`tools/subskills.mjs` + `styles.mjs` by `tools/build-subskills.mjs` — never edit
`subskills/` by hand.

## The Lemo-Opuscar library

`lemo-opuscar` ships **~100 film styles** with guides, not just names:
`~/lemo-opuscar/styles/<slug>/STYLE.md`, plus `AGENTS.md`, `TECHNIQUE.md` and the
`core/` render tools.

```
sh "$HOME/.agents/skills/lemo-opuscar/scripts/setup.sh"        # clone / update, prints LIB=<path>
ls "$HOME/lemo-opuscar/styles"                                  # browse the catalogue
cat "$HOME/lemo-opuscar/styles/impasto/STYLE.md"                # read one style's rules
```

Use it in one of two ways:

1. **It names the treatment, we render it.** If the user asks for a look that one
   of the six presets already covers (woodblock, sumi-e, riso, blueprint,
   newsprint, cel anime), map the ask to the preset and render. This is the
   default: the cast, timing and pipeline stay exactly as documented here.
2. **It names the treatment, the library is the reference.** If the ask is a style
   we do not ship (impasto oil, watercolour, satellite briefing, exploded teardown,
   ASCII CRT, pixel RPG…), read that style's `STYLE.md` and pull its *rules* into a
   new preset (see below) — or hand the whole film to the `lemo-opuscar` skill and
   accept that it is a different renderer, without Aryan and Meera.

Quick map for common asks:

| Ask | Do this |
|---|---|
| "anime", "cel", "90s anime" | `--style anime` |
| "ink wash", "sumi-e", "rice paper" | `--style inkwash` |
| "ukiyo-e", "woodblock", "Hokusai", "Edo print" | `--style ukiyoe` |
| "riso", "risograph", "two-ink print" | `--style riso` |
| "blueprint", "CAD", "patent drawing", "schematic" | `--style blueprint` |
| "newspaper", "dossier", "true crime board", "halftone" | `--style newsprint` |
| "oil painting", "impasto", "watercolour", "satellite briefing", "exploded teardown", "ASCII CRT", "pixel RPG" | read `~/lemo-opuscar/styles/<slug>/STYLE.md` and add a preset (below), or run `lemo-opuscar` on its own |

## Adding a preset (5 edits, no pipeline changes)

1. `styles.mjs` — add the preset: `id`, `lemo`, `label`, `blurb`, `palettes`,
   `backdrops`, `grade`, `sheet`, `avoid`, `aliases`.
2. `template/src/theme.ts` — if it needs a ground the palette list does not have,
   add a palette key + values (and the `PaletteKey` union member).
3. `template/src/style.ts` — add the matching `Skin` (`lightCaption`, `paper`,
   `duotone`, `halftone`, `grid`, `edge`, grain, vignette, `scrim`, caption voice) and
   extend the `StyleId` union; add its ground/finish/frame motifs in
   `components/StyleLayer.tsx` and, if it replaces backdrops, a branch in
   `components/Backdrop.tsx`. Ids must match `styles.mjs`.
4. `template/src/scenesConfig.ts` — extend the `StyleId` union in the checked-in
   template config as well (the generator writes the same union for new projects).
5. (Repo only) `tools/subskills.mjs` — add a `STYLE_SKILLS.<id>` entry, run
   `node tools/build-subskills.mjs`, then `node createv/scripts/selftest.mjs`
   (it scaffolds every preset from its documented command and checks the routing).

Then: typecheck (`npx tsc --noEmit`), render a still at frame 45 and a mid-shot (~frame
700), and check that (a) the world reads as the style from the **fixed frame** layer
too — the camera push-in crops the top ~90 px of the stage, so mastheads and title
blocks belong in the frame layer, (b) the cast still looks like the chosen look and
keeps its colours, (c) the captions are legible on the stock, (d) the scrim is not a grey
slab.

Keep it to one stock, one ink bias, one type voice, at most two plate offsets. A style
that needs three overlays to read stops looking like a print and starts looking like a
filter.
