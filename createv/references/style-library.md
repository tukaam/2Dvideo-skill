# Visual styles — one video, one treatment

`/createv` renders the cast in **one style per video**. A style is not a filter: it
sets the paper, the ink, the palette family, the backdrops the world is allowed to
stand in, the art direction line in the scene sheet, and the voice of the captions.

```
/createv "why morning routines fail" --style ukiyoe
/createv "the myth of 10,000 hours" --style inkwash --seconds 75
/createv "how a car engine works" --style blueprint
```

`--style` accepts the preset id, the upstream Lemo-Opuscar slug, or an alias
(`--style risograph`, `--style sumi-e`, `--style cad`, `--style news`).
`node scripts/createv.mjs --help` prints the current list. Unknown values exit
with the list instead of silently falling back — a wrong style is a wrong video.

## The six presets

| id | Channels (Lemo-Opuscar) | Ground | Skin | Captions |
|---|---|---|---|---|
| `anime` *(default)* | `cel-anime-80s` | any palette, 8 backdrops | none — the template's own look | bold Arial, white, mint-cyan / pastel-yellow |
| `inkwash` | `ink-wash` | `ricepaper`, `mono`, `midnight` | rice-paper fibre, cool ink duotone, deep vignette | serif, **dark indigo ink on paper**, teal + burnt-orange highlights |
| `ukiyoe` | `ukiyoe` | `washi`, `sand`, `sunset` | ochre washi, indigo duotone, offset vermilion plate, ink bleed | serif, dark indigo, **vermilion** highlights |
| `riso` | `risograph` | `risoInk`, `candy`, `cyber` | paper 0.16, pink/teal duotone, halftone dots, misregistered plate | heavy sans, **dark navy**, misregistered pink/cyan shadow |
| `blueprint` | `blueprint` | `draft`, `midnight`, `mono` | deep-blue ground, drafting grid at 56 px, cyan duotone | monospace, white, cyan + amber |
| `newsprint` | `halftone-dossier` | `press`, `mono`, `sand` | cheap stock, black halftone, sepia duotone, red plate drift | serif, white, soft teal + amber |

The print grounds (`ricepaper`, `washi`, `risoInk`, `draft`, `press`) live in
`template/src/theme.ts` next to the mood palettes. They are paper and ink, not
moods: the overlay only has to add tooth on top of a ground that already reads.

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
`tools/subskills.mjs` + this directory's `styles.mjs` by
`tools/build-subskills.mjs` — never edit `subskills/` by hand.

## What a style changes

**Generator half — `styles.mjs`**

- `palettes` / `backdrops`: the shot rota is restricted to these, so a ukiyo-e
  video never drifts into a cyberpunk alley. Looks outside the family fall back to
  it; variety comes from backdrops, camera moves and the palette rotation.
- `sheet` / `avoid`: the art-direction and negative lines in
  `content/scene-sheet.md`. `styledPrompt()` swaps the default "90s retro anime"
  tail for the style's line, so every shot prompt in the sheet matches the render.
- `grade`: forces the colour grade (`cool`, `warm`, `neon`, `noir`) for that style.
- The style is stamped at the top of `content/script.md`, `content/scene-sheet.md`
  and `src/scenesConfig.ts` (`STYLE`), plus L11/L12 in every prompt layer stack.

**Renderer half — `template/src/style.ts` + `components/StyleLayer.tsx`**

Two passes, deliberately:

- `variant="ground"` sits **under the cast**, over the backdrop: paper stock,
  ink duotone, second plate, halftone or drafting grid. The *world* is the print.
- `variant="finish"` sits **over the cast**: plate drift at a whisper, ink bleed
  at the frame edge, tinted falloff. The cast keeps its locked colours — it is
  printed *into* the sheet, not painted over.

Tinting the characters is what makes a style preset look like a sepia Instagram
filter, so `StyleLayer` never does it at full strength. Aryan's sage-green jacket
and Meera's lavender cardigan must survive every style.

**Captions in style**

- `lightCaption: true` (ink wash, ukiyo-e, riso) drops the legibility scrim and
  prints dark ink type on the sheet. White type over a cream woodblock would need
  a grey slab under it — that slab is the tell of a filter.
- `skin.scrim` is the ink colour for the remaining styles, so the gradient under
  the subtitles reads as an ink wash, not a grey rectangle.
- Character coding never changes: Aryan's highlight stays in the mint/teal family,
  Meera's in the warm family, in every preset.

## The Lemo-Opuscar library

`lemo-opuscar` is installed in this system and ships **~100 film styles** with
guides, not just names: `~/lemo-opuscar/styles/<slug>/STYLE.md`, plus
`AGENTS.md`, `TECHNIQUE.md` and the `core/` render tools.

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
   we do not ship (impasto oil, watercolour, ukiyo-e *with* visible carving,
   satellite briefing, exploded teardown, ASCII CRT, pixel RPG…), read that
   style's `STYLE.md` and pull its *rules* into a new preset (see below) — or hand
   the whole film to the `lemo-opuscar` skill and accept that it is a different
   renderer, without Aryan and Meera.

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

## Adding a preset (4 edits, no pipeline changes)

1. `styles.mjs` — add the preset: `id`, `lemo`, `label`, `blurb`, `palettes`,
   `backdrops`, `grade`, `sheet`, `avoid`, `aliases`.
2. `template/src/theme.ts` — if it needs a ground the palette list does not have,
   add a palette key + values (and the `PaletteKey` union member).
3. `template/src/style.ts` — add the matching `Skin` (paper, duotone, plate,
   halftone/grid, edge, grain, vignette, `scrim`, `lightCaption`, caption voice)
   and extend the `StyleId` union. Ids must match `styles.mjs`.
4. `template/src/scenesConfig.ts` — extend the `StyleId` union in the checked-in
   template config as well (the generator writes the same union for new projects).

5. (Repo only) `tools/subskills.mjs` — add a `STYLE_SKILLS.<id>` entry, run
   `node tools/build-subskills.mjs`, then `node createv/scripts/selftest.mjs`
   (it scaffolds every preset from its documented command and checks the routing).

Then: typecheck (`npx tsc --noEmit`), render a still at frame 100 and one at ~700,
and check that (a) the world reads as the style, (b) the cast still looks like
Aryan and Meera, (c) the captions are legible on the stock, (d) the scrim is not a
grey slab.

Keep it to one texture, one colour bias, one type voice, at most a two-plate
offset. A skin that needs three overlays to read is too heavy — the video stops
looking like a print and starts looking like a filter.
