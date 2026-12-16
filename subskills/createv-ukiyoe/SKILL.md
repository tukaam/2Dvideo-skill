---
name: createv-ukiyoe
description: "Ukiyo-e woodblock look preset for the createv video factory. Use when the user asks for ukiyo-e, ukiyoe, woodblock print, Edo style or runs `/createv-ukiyoe \"<topic>\"`. Thin preset: load the `createv` skill and run its scaffolder with `--style ukiyoe` to get a 60 s+ vertical 9:16 Short (1080x1920, 30 fps) with the locked Aryan & Meera cast, English subtitles and a language-aware Kitten TTS voiceover."
version: 1.0.0
---

# /createv-ukiyoe — Ukiyo-e woodblock short

> **Named preset of `/createv`.** It does not change the pipeline — it pins the look and hands you the exact command. The cast, 60 s minimum, layered 2D animation, audio and QA gate come from the main `createv` skill.

**The look:** Edo woodblock print: indigo, vermilion and cream, flat planes, bold outline.

## When to use it
- The user asks for one of these looks — **ukiyo-e** · **ukiyoe** · **woodblock print** · **Edo style** · **Hokusai look** — or runs `/createv-ukiyoe "<topic>"`.
- The topic fits: Heritage, history, tradition and old-wisdom stories; also a striking look for myth-busting and timeless lessons.

## Run it (3 steps)
1. **Load the main skill** — load `createv` (or read its `SKILL.md`: `../createv/SKILL.md` when installed, `../../createv/SKILL.md` in a repo checkout) and follow its pipeline. Start with its **Agent quick start**.
2. **Scaffold + render** with this preset:
   ```bash
   node "$HOME/.agents/skills/createv/scripts/createv.mjs" "<TOPIC>" --style ukiyoe --render
   ```
   Not installed at `~/.agents/skills/createv`? From a repo checkout run `node ../../createv/scripts/createv.mjs "<TOPIC>" --style ukiyoe --render` (paths relative to this skill's folder). Output lands in `./out/<slug>/video.mp4`; pass `--out ./out/my-cut` to choose the folder.
3. **Verify by looking** — apply `createv/references/qa-checklist.md` (format, English subtitles in every shot, locked cast, motion in every shot, non-silent audio in the right language tag, loop seam) and open the extracted frames before reporting done.

**Look proof before the full render:** swap `--render` for `--still --frame 45` (one PNG at `out/<slug>/out/still.png`) or use `--render --frames 0-90` for the first 3 seconds.

## What this preset pins
| Setting | Value |
|---|---|
| `--style` | `ukiyoe` — Ukiyo-e woodblock (Lemo-Opuscar: `ukiyoe`) |
| Palettes it draws from | `washi`, `sand`, `sunset` |
| Backdrops it draws from | `rooftop`, `city`, `paper`, `studio` |
| Art direction (L11) | ukiyo-e woodblock print, flat indigo and vermilion planes, carved outline, washi paper grain |
| Avoid list (L12) | no soft airbrush shading, no 3D lighting, no photo texture |
| Captions | serif, dark indigo ink with vermilion highlights (no scrim) |
| Suggested `--genre` | story, myth, explainer (omit to auto-detect) |
| Length | 60 s minimum = 15+ shots of 4 s; `--seconds 90` gives 23 shots (92 s) |
| Voice | English by default; Hindi when the prompt says "in Hindi" or you pass `--lang hi` |
| Subtitles | English, always |

## Good first topics for this skill
```bash
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "The myth of 10,000 hours" --style ukiyoe --out ./out/the-myth-of-10-000-hours --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "Old wisdom for people who scroll too much" --style ukiyoe --out ./out/old-wisdom-for-people-who-scroll --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "Why the first shortcuts were invented in Edo" --style ukiyoe --out ./out/why-the-first-shortcuts-were --render
```

## Useful tweaks
- `--genre explainer|comparison|listicle|story|myth|promo|motivation|quote` — pick the story shape.
- `--style ukiyoe` is already applied — add `--palette <key>` / `--backdrop <key>` only when you deliberately want to force one (the lists above are the preset's family).
- `--seconds 90` — longer cut; `--anim smooth|twos|threes|auto` — cast drawing rate; `--all-cast` — keep Aryan & Meera in every shot.
- `--lang hi` (or "in Hindi" in the topic) — Hindi voiceover, subtitles stay English; `--dual-audio` adds a second track.
- `--no-audio` / `--no-install` / `--still` — fast drafts and CI checks.
- Pairs well with `--genre story` (origin stories) and `--genre myth` (old beliefs vs new truth).
- Keep the topic punchy: four to ten words give the bold woodblock composition room.

## Do not change
- **Cast lock** — Aryan (sage-green utility jacket, round silver glasses, chai cup) and Meera (cream-lavender cardigan, pastel-yellow hairclip) come from `createv/template/assets/HeroCharacter.tsx` and `Meera.tsx`. Never redraw them; the style prints the world, not the cast.
- **Format** — 1080x1920 (9:16), 30 fps, 60 s minimum (1800+ frames).
- **English subtitles** in every shot, whatever the voiceover language.
- **No watermark, logo or brand tag.**
- **Verify by looking** at rendered frames before calling the video done.
