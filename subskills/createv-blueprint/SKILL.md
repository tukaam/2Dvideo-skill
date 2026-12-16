---
name: createv-blueprint
description: "Blueprint / CAD look preset for the createv video factory. Use when the user asks for blueprint, CAD, schematic, engineering drawing or runs `/createv-blueprint \"<topic>\"`. Thin preset: load the `createv` skill and run its scaffolder with `--style blueprint` to get a 60 s+ vertical 9:16 Short (1080x1920, 30 fps) with the locked Aryan & Meera cast, English subtitles and a language-aware Kitten TTS voiceover."
version: 1.0.0
---

# /createv-blueprint — Blueprint / CAD short

> **Named preset of `/createv`.** It does not change the pipeline — it pins the look and hands you the exact command. The cast, 60 s minimum, layered 2D animation, audio and QA gate come from the main `createv` skill.

**The look:** Engineering blueprint: cyan grid, white linework, callout boxes.

## When to use it
- The user asks for one of these looks — **blueprint** · **CAD** · **schematic** · **engineering drawing** · **technical explainer look** — or runs `/createv-blueprint "<topic>"`.
- The topic fits: Technical and systems topics — how-it-works, architecture, productivity systems, study plans, product breakdowns.

## Run it (3 steps)
1. **Load the main skill** — load `createv` (or read its `SKILL.md`: `../createv/SKILL.md` when installed, `../../createv/SKILL.md` in a repo checkout) and follow its pipeline. Start with its **Agent quick start**.
2. **Scaffold + render** with this preset:
   ```bash
   node "$HOME/.agents/skills/createv/scripts/createv.mjs" "<TOPIC>" --style blueprint --render
   ```
   Not installed at `~/.agents/skills/createv`? From a repo checkout run `node ../../createv/scripts/createv.mjs "<TOPIC>" --style blueprint --render` (paths relative to this skill's folder). Output lands in `./out/<slug>/video.mp4`; pass `--out ./out/my-cut` to choose the folder.
3. **Verify by looking** — apply `createv/references/qa-checklist.md` (format, English subtitles in every shot, locked cast, motion in every shot, non-silent audio in the right language tag, loop seam) and open the extracted frames before reporting done.

**Look proof before the full render:** swap `--render` for `--still --frame 45` (one PNG at `out/<slug>/out/still.png`) or use `--render --frames 0-90` for the first 3 seconds.

## What this preset pins
| Setting | Value |
|---|---|
| `--style` | `blueprint` — Blueprint / CAD (Lemo-Opuscar: `blueprint`) |
| Palettes it draws from | `draft`, `midnight`, `mono` |
| Backdrops it draws from | `grid`, `studio`, `space` |
| Art direction (L11) | engineering blueprint, cyan drafting grid, white line work, technical callouts |
| Avoid list (L12) | no painterly shading, no warm palette, no halftone |
| Captions | monospace, white on a blue-print scrim |
| Suggested `--genre` | explainer, comparison, listicle (omit to auto-detect) |
| Length | 60 s minimum = 15+ shots of 4 s; `--seconds 90` gives 23 shots (92 s) |
| Voice | English by default; Hindi when the prompt says "in Hindi" or you pass `--lang hi` |
| Subtitles | English, always |

## Good first topics for this skill
```bash
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "How the metro moves 100 people in one train" --style blueprint --out ./out/how-the-metro-moves-100-people-in --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "How to design a morning routine that survives a bad day" --style blueprint --out ./out/how-to-design-a-morning-routine --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "How one cache lookup saves a million database reads" --style blueprint --out ./out/how-one-cache-lookup-saves-a --render
```

## Useful tweaks
- `--genre explainer|comparison|listicle|story|myth|promo|motivation|quote` — pick the story shape.
- `--style blueprint` is already applied — add `--palette <key>` / `--backdrop <key>` only when you deliberately want to force one (the lists above are the preset's family).
- `--seconds 90` — longer cut; `--anim smooth|twos|threes|auto` — cast drawing rate; `--all-cast` — keep Aryan & Meera in every shot.
- `--lang hi` (or "in Hindi" in the topic) — Hindi voiceover, subtitles stay English; `--dual-audio` adds a second track.
- `--no-audio` / `--no-install` / `--still` — fast drafts and CI checks.
- Pairs well with `--genre explainer` (steps read like a spec sheet).
- Use `--genre comparison` for A-vs-B technical decisions.
- For a longer walkthrough pass `--seconds 90` (23 shots).

## Do not change
- **Cast lock** — Aryan (sage-green utility jacket, round silver glasses, chai cup) and Meera (cream-lavender cardigan, pastel-yellow hairclip) come from `createv/template/assets/HeroCharacter.tsx` and `Meera.tsx`. Never redraw them; the style prints the world, not the cast.
- **Format** — 1080x1920 (9:16), 30 fps, 60 s minimum (1800+ frames).
- **English subtitles** in every shot, whatever the voiceover language.
- **No watermark, logo or brand tag.**
- **Verify by looking** at rendered frames before calling the video done.
