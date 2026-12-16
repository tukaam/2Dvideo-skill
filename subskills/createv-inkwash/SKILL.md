---
name: createv-inkwash
description: "Ink wash (sumi-e) look preset for the createv video factory. Use when the user asks for ink wash, sumi-e, ink painting, minimal ink or runs `/createv-inkwash \"<topic>\"`. Thin preset: load the `createv` skill and run its scaffolder with `--style inkwash` to get a 60 s+ vertical 9:16 Short (1080x1920, 30 fps) with the recurring Aryan & Meera cast (house look or restyled via --cast flags), English subtitles and a language-aware Kitten TTS voiceover."
version: 1.0.0
---

# /createv-inkwash — Ink wash (sumi-e) short

> **Named preset of `/createv`.** It does not change the pipeline — it pins the look and hands you the exact command. The cast (house look or restyled with `--cast-*`), 60 s minimum, layered 2D animation, audio and QA gate come from the main `createv` skill.

**The look:** Cream rice paper, wet ink-wash mountain bands, dry-brush strokes, swaying bamboo and a red hanko seal; dark-ink captions printed straight on the paper.

## When to use it
- The user asks for one of these looks — **ink wash** · **sumi-e** · **ink painting** · **minimal ink** · **calm ink look** — or runs `/createv-inkwash "<topic>"`.
- The topic fits: Calm, reflective or philosophical lines — quotes, lessons, slow-burn stories. Lots of negative space makes every word land.

## Run it (3 steps)
1. **Load the main skill** — load `createv` (or read its `SKILL.md`: `../createv/SKILL.md` when installed, `../../createv/SKILL.md` in a repo checkout) and follow its pipeline. Start with its **Agent quick start**.
2. **Scaffold + render** with this preset:
   ```bash
   node "$HOME/.agents/skills/createv/scripts/createv.mjs" "<TOPIC>" --style inkwash --render
   ```
   Not installed at `~/.agents/skills/createv`? From a repo checkout run `node ../../createv/scripts/createv.mjs "<TOPIC>" --style inkwash --render` (paths relative to this skill's folder). Output lands in `./out/<slug>/video.mp4`; pass `--out ./out/my-cut` to choose the folder.
3. **Verify by looking** — apply `createv/references/qa-checklist.md` (format, English subtitles in every shot, cast matches the requested look, style treatment visible, motion in every shot, non-silent audio in the right language tag, loop seam) and open the extracted frames before reporting done.

**Look proof before the full render:** swap `--render` for `--still --frame 45` (one PNG at `out/<slug>/out/still.png`) or use `--render --frames 0-90` for the first 3 seconds.

## What this preset pins
| Setting | Value |
|---|---|
| `--style` | `inkwash` — Ink wash (sumi-e) (Lemo-Opuscar: `ink-wash`) |
| Palettes it draws from | `ricepaper`, `inkMist`, `washi` |
| Backdrops it draws from | `paper`, `rooftop`, `city`, `room` |
| Art direction (L11) | sumi-e ink wash on rice paper, wet bleeding edges, generous negative space, no hard fills |
| Avoid list (L12) | no glossy gradients, no neon, no dense detail, no halftone |
| Captions | serif, dark indigo ink printed on the paper (no scrim), teal + burnt-orange speaker highlights |
| Suggested `--genre` | quote, story, motivation (omit to auto-detect) |
| Length | 60 s minimum = 15+ shots of 4 s; `--seconds 90` gives 23 shots (92 s) |
| Voice | English by default; Hindi when the prompt says "in Hindi" or you pass `--lang hi` |
| Subtitles | English, always |

## Good first topics for this skill
```bash
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "Discipline is choosing what you want most over what you want now" --style inkwash --out ./out/discipline-is-choosing-what-you --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "The quieter the mind, the clearer the move" --style inkwash --out ./out/the-quieter-the-mind-the-clearer --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "How I stopped rushing and finished more" --style inkwash --out ./out/how-i-stopped-rushing-and-finished --render
```

## Useful tweaks
- `--genre explainer|comparison|listicle|story|myth|promo|motivation|quote` — pick the story shape.
- `--style inkwash` is already applied — add `--palette <key>` / `--backdrop <key>` only when you deliberately want to force one (the lists above are the preset's family).
- `--seconds 90` — longer cut; `--anim smooth|twos|threes|auto` — cast drawing rate; `--all-cast` — keep Aryan & Meera in every shot.
- `--cast-aryan "<text>"` / `--cast-meera "<text>"` / `--cast "Aryan: ...; Meera: ..."` / `--cast-file <json>` — restyle the cast for this video (default: house looks).
- `--lang hi` (or "in Hindi" in the topic) — Hindi voiceover, subtitles stay English; `--dual-audio` adds a second track.
- `--no-audio` / `--no-install` / `--still` — fast drafts and CI checks.
- Write the topic as one clean sentence — this style gives empty space to the line, not to dense lists.
- Pair with `--genre quote` or `--genre story`, and add `--anim auto` (or `--anim threes`) for a painted, held feel.
- Great with a Hindi voiceover: add "in Hindi" to the topic or pass `--lang hi`.

## Do not change
- **Cast** — Aryan and Meera come from `createv/template/assets/HeroCharacter.tsx` and `Meera.tsx` and read the look from `src/castConfig.ts` (house look by default; restyle per video with `--cast-aryan` / `--cast-meera` / `--cast` / `--cast-file`, see `createv/references/cast-bible.md`). Never redraw them; the style prints the world, not the cast.
- **Format** — 1080x1920 (9:16), 30 fps, 60 s minimum (1800+ frames).
- **English subtitles** in every shot, whatever the voiceover language.
- **No watermark, logo or brand tag.**
- **Verify by looking** at rendered frames before calling the video done.
