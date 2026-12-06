# /createv — Full Pipeline Reference

Input: a single quoted topic/quote. Output: a 35–40 s bilingual (EN + HI) 9:16 anime short.

## Stage map

| Stage | Skill family | Artifact | Gate |
|---|---|---|---|
| 0. Spec | absolute | `spec.md` (promise, duration, languages, success criteria) | spec written before build |
| 1. Hooks + script | content-skills | `content/script-en.md`, `content/script-hi.md` | ≥2 EN + ≥2 HI hooks, both scripts complete |
| 2. Treatment + timeline + scene sheet | video-director | `content/scene-sheet.md`, `content/timeline.json` | 10–12 beats, 35–40 s, loop matches |
| 3. Remotion build | remotion-dev | `src/` composition | bundles without error |
| 4. Verify | absolute + video-director | still + QA report | QA checklist passes |
| 5. Deliver | — | `video.mp4`, `REPORT.md` | honest report |

## Beat structure (video-director register)

1. **The Hook (0–3 s)** — mid-chaos visual gag + bold scroll-stopper.
2. **The "Hard Way" Illusion (3–15 s)** — one person struggling, then zoom out to 100+ repeating the same waste.
3. **The 4th-Wall Pause & Smart Shift (15–25 s)** — Aryan enters, snaps fingers, sips chai, redirects to the smart alternative.
4. **The 3-Way Win (25–35 s)** — Individual win · Customer/Society win · System/Planet win.
5. **Comedic Punchline & Loop (35–40 s)** — chibi reaction / deadpan one-liner that loops to the hook.

## Scene prompt sheet requirements

For each micro-scene: timestamp & duration; VO/audio sync + SFX; camera & motion; master 2D prompt; negative prompt. Locked character prompts are pasted verbatim (see `cast-bible.md`) with only action/expression, camera and background changed.

## Timing math

- 30 fps → frames = seconds × 30.
- 10 scenes at 3/4 s ≈ 37–40 s ≈ 1110–1200 frames.
- Keep every scene 2.5–4 s. No beat longer than 5 s.

## Render commands

```bash
# still (look proof)
npx remotion still src/index.tsx MyComposition out/still.png --frame=45

# draft (fast)
npx remotion render src/index.tsx MyComposition out/draft.mp4 --frames=0-90

# master
npx remotion render src/index.tsx MyComposition out/video.mp4 \
  --image-format jpeg --codec h264 --crf 18 --overwrite
```
