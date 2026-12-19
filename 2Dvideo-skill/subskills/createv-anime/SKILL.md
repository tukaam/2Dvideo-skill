---
name: createv-anime
description: "Anime look preset for the createv video factory. Use when the user asks for 2D anime, anime short, cel anime, Shinkai lighting or runs `/createv-anime \"<topic>\"`. Thin preset: load the `createv` skill and run its scaffolder with `--style anime` to get a 60 s+ vertical 9:16 Short (1080x1920, 30 fps) with the recurring Aryan & Meera cast (house look or restyled via --cast flags), English subtitles and a language-aware Kitten TTS voiceover."
version: 1.0.0
---

# /createv-anime — Anime short

> **Named preset of `/createv`.** It does not change the pipeline — it pins the look and hands you the exact command. The cast (house look or restyled with `--cast-*`), 60 s minimum, layered 2D animation, audio and QA gate come from the main `createv` skill.

**The look:** The house look: 90s TV-anime cel, clean lineart, two-tone shading, warm rim light, soft bloom and film grain over the scene backdrop.

## When to use it
- The user asks for one of these looks — **2D anime** · **anime short** · **cel anime** · **Shinkai lighting** · **the default look** — or runs `/createv-anime "<topic>"`.
- The topic fits: Default choice for any topic. Highest contrast on mobile and the fastest look to read at a glance.

## Run it (3 steps)
1. **Load the main skill** — load `createv` (or read its `SKILL.md`: `../createv/SKILL.md` when installed, `../../createv/SKILL.md` in a repo checkout) and follow its pipeline. Start with its **Agent quick start**.
2. **Scaffold + render** with this preset:
   ```bash
   node "$HOME/.agents/skills/createv/scripts/createv.mjs" "<TOPIC>" --style anime --render
   ```
   Not installed at `~/.agents/skills/createv`? From a repo checkout run `node ../../createv/scripts/createv.mjs "<TOPIC>" --style anime --render` (paths relative to this skill's folder). Output lands in `./out/<slug>/video.mp4`; pass `--out ./out/my-cut` to choose the folder.
3. **Verify by looking** — apply `createv/references/qa-checklist.md` (format, English subtitles in every shot, cast matches the requested look, style treatment visible, motion in every shot, non-silent audio in the right language tag, loop seam) and open the extracted frames before reporting done.

**Look proof before the full render:** swap `--render` for `--still --frame 45` (one PNG at `out/<slug>/out/still.png`) or use `--render --frames 0-90` for the first 3 seconds.

## What this preset pins
| Setting | Value |
|---|---|
| `--style` | `anime` — 2D anime (default) (Lemo-Opuscar: `cel-anime-80s`) |
| Palettes it draws from | `candy`, `cafe`, `sunset`, `pastel`, `sand`, `forest`, `midnight`, `cyber`, `monsoon`, `mono` |
| Backdrops it draws from | `room`, `city`, `rooftop`, `studio`, `transit`, `grid`, `paper`, `space` |
| Art direction (L11) | clean lineart, flat cel shading, 90s retro anime, Shinkai lighting |
| Avoid list (L12) | no 3D CGI, no painterly brushwork, no halftone dots |
| Captions | bold Arial, white with mint-cyan (Aryan) / pastel-yellow (Meera) highlights |
| Suggested `--genre` | auto (works with every genre) (omit to auto-detect) |
| Length | 60 s minimum = 15+ shots of 4 s; `--seconds 90` gives 23 shots (92 s) |
| Voice | English by default; Hindi when the prompt says "in Hindi" or you pass `--lang hi` |
| Subtitles | English, always |

## Good first topics for this skill
```bash
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "Hard work is overrated when you ignore tools that already exist" --style anime --out ./out/hard-work-is-overrated-when-you --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "The myth of 10,000 hours" --style anime --out ./out/the-myth-of-10-000-hours --render
node "$HOME/.agents/skills/createv/scripts/createv.mjs" "100 people driving solo cars in traffic vs. taking the metro" --style anime --out ./out/100-people-driving-solo-cars-in --render
```

## Useful tweaks
- `--genre explainer|comparison|listicle|story|myth|promo|motivation|quote` — pick the story shape.
- `--style anime` is already applied — add `--palette <key>` / `--backdrop <key>` only when you deliberately want to force one (the lists above are the preset's family).
- `--seconds 90` — longer cut; `--anim smooth|twos|threes|auto` — cast drawing rate; `--all-cast` — keep Aryan & Meera in every shot.
- `--cast-aryan "<text>"` / `--cast-meera "<text>"` / `--cast "Aryan: ...; Meera: ..."` / `--cast-file <json>` — restyle the cast for this video (default: house looks).
- `--lang hi` (or "in Hindi" in the topic) — Hindi voiceover, subtitles stay English; `--dual-audio` adds a second track.
- `--no-audio` / `--no-install` / `--still` — fast drafts and CI checks.
- Add `--anim twos` (or `--anim auto`) for a hand-drawn TV broadcast feel; leave the default `smooth` for crisp kinetic motion.
- Add `--all-cast` to keep Aryan and Meera in all 15+ shots (no graphic-only countdown / chart beats).
- Best pairings: any `--genre`.

## Do not change
- **Cast** — Aryan and Meera come from `createv/template/assets/HeroCharacter.tsx` and `Meera.tsx` and read the look from `src/castConfig.ts` (house look by default; restyle per video with `--cast-aryan` / `--cast-meera` / `--cast` / `--cast-file`, see `createv/references/cast-bible.md`). Never redraw them; the style prints the world, not the cast.
- **Format** — 1080x1920 (9:16), 30 fps, 60 s minimum (1800+ frames).
- **English subtitles** in every shot, whatever the voiceover language.
- **No watermark, logo or brand tag.**
- **Verify by looking** at rendered frames before calling the video done.
