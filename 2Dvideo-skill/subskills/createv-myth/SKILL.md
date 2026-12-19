---
name: createv-myth
description: "Myth-buster preset for the createv video factory. Use when the user wants the myth of ..., misconception, the truth about ..., why X is wrong or runs `/createv-myth \"<topic>\"`. Thin preset: load the `createv` skill and run its scaffolder with `--genre myth` (suggested look: newsprint, or anime) to get a 60 s+ vertical 9:16 Short (1080x1920, 30 fps) with the recurring Aryan & Meera cast (house look or restyled via --cast flags), English subtitles and a language-aware Kitten TTS voiceover."
version: 1.0.0
---

# /createv-myth — Myth-buster short

> **Named preset of `/createv`.** It does not change the pipeline — it pins the story shape and hands you the exact command. The cast (house look or restyled with `--cast-*`), 60 s minimum, layered 2D animation, audio and QA gate come from the main `createv` skill.

**The shape:** Myth vs truth: hook → the truth → why it sticks → the cost → the fix → proof → win → countdown → loop.

## When to use it
- The user asks for one of these — **the myth of ...** · **misconception** · **the truth about ...** · **why X is wrong** · **biggest lie ...** — or runs `/createv-myth "<topic>"`.
- The topic fits: Correcting popular advice, old-wife wisdom, viral hacks or "everyone says X" claims.

## Run it (3 steps)
1. **Load the main skill** — load `createv` (or read its `SKILL.md`: `../createv/SKILL.md` when installed, `../../createv/SKILL.md` in a repo checkout) and follow its pipeline. Start with its **Agent quick start**.
2. **Scaffold + render** with this preset:
   ```bash
   node "$HOME/.agents/skills/createv/scripts/createv.mjs" "<TOPIC>" --genre myth --render
   ```
   Not installed at `~/.agents/skills/createv`? From a repo checkout run `node ../../createv/scripts/createv.mjs "<TOPIC>" --genre myth --render` (paths relative to this skill's folder). Output lands in `./out/<slug>/video.mp4`; pass `--out ./out/my-cut` to choose the folder.
3. **Verify by looking** — apply `createv/references/qa-checklist.md` (format, English subtitles in every shot, cast matches the requested look, style treatment visible, motion in every shot, non-silent audio in the right language tag, loop seam) and open the extracted frames before reporting done.

**Look proof before the full render:** swap `--render` for `--still --frame 45` (one PNG at `out/<slug>/out/still.png`) or use `--render --frames 0-90` for the first 3 seconds.

## What this preset pins
| Setting | Value |
|---|---|
| `--genre` | `myth` — Myth-buster |
| Story beats | THE MYTH → THE TRUTH → WHY IT STICKS → THE COST → THE PAUSE → THE FIX → THE PROOF → THE WIN → THE COUNTDOWN → THE LOOP |
| Shot plan | 10 story beats woven into 15+ shots of 4 s = **60 s minimum** (1800 frames) |
| Suggested `--style` | newsprint, or anime (omit for the default `anime` look) |
| Drawing rate | default `smooth` (on ones); `--anim auto` picks the hold rate for this genre |
| Length | 60 s minimum; `--seconds 90` gives 23 shots (92 s) |
| Voice | English by default; Hindi when the prompt says "in Hindi" or you pass `--lang hi` |
| Subtitles | English, always |

## Good first topics for this skill
```bash
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "The myth of 10,000 hours" --genre myth --out ./out/the-myth-of-10-000-hours --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "The truth about morning routines" --genre myth --out ./out/the-truth-about-morning-routines --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "Why your 8-hour study day is a lie" --genre myth --out ./out/why-your-8-hour-study-day-is-a-lie --render
```

## Useful tweaks
- `--style anime|inkwash|ukiyoe|riso|blueprint|newsprint` — pick the look (or load the matching `createv-<style>` skill).
- `--genre myth` is already applied.
- `--seconds 90` — longer cut; `--anim smooth|twos|threes|auto` — cast drawing rate; `--all-cast` — keep Aryan & Meera in every shot.
- `--cast-aryan "<text>"` / `--cast-meera "<text>"` / `--cast "Aryan: ...; Meera: ..."` / `--cast-file <json>` — restyle the cast for this video (default: house looks).
- `--lang hi` (or "in Hindi" in the topic) — Hindi voiceover, subtitles stay English; `--dual-audio` adds a second track.
- `--no-audio` / `--no-install` / `--still` — fast drafts and CI checks.
- Start with "The myth of …" or "The truth about …" so the genre is detected.
- Pair with `--style newsprint`: the MYTH / TRUTH stamp beats land like front-page headlines.

## Do not change
- **Cast** — Aryan and Meera come from `createv/template/assets/HeroCharacter.tsx` and `Meera.tsx` and read the look from `src/castConfig.ts` (house look by default; restyle per video with `--cast-aryan` / `--cast-meera` / `--cast` / `--cast-file`, see `createv/references/cast-bible.md`). Never redraw them; the style prints the world, not the cast.
- **Format** — 1080x1920 (9:16), 30 fps, 60 s minimum (1800+ frames).
- **English subtitles** in every shot, whatever the voiceover language.
- **No watermark, logo or brand tag.**
- **Verify by looking** at rendered frames before calling the video done.
