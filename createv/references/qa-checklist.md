# /createv — QA Checklist (verification gate)

Run after the master render. Report only what you measured or opened.

## File & format
- [ ] MP4 exists at `out/<slug>/out/video.mp4` and is non-empty (> 500 KB).
- [ ] Resolution exactly **1080×1920**.
- [ ] Frame rate **30 fps**.
- [ ] Duration **≥ 60 s** (60 s = 15 shots; `--seconds 90` = 23 shots / 92 s).
- [ ] Codec **H.264 / yuv420p**.

## Layer stack & timing
- [ ] Every scene has a layer stack: depth haze + atmosphere + foreground + bloom + grade + halation visible in the config.
- [ ] Consecutive scenes do not repeat the same palette **and** backdrop combination.
- [ ] Cast is animated with an acting beat (anticipation visible before the move, settle after it) — not a linear slide.
- [ ] Any smear frame exists for **1–2 frames only** (a smear held longer looks like a mutated shape).
- [ ] Any impact frame exists for **1–2 frames only**, and its focus lines start outside the character silhouette (no lines across faces).
- [ ] Whip-in (when used) is 4–6 frames and does not empty the stage.
- [ ] No dead-still hold anywhere: a long pose still drifts/breathes.
- [ ] Drawing rate matches the request (`--anim`), and lip-sync still reads at the chosen rate.
- [ ] Frames inspected: the impact frame, the first frame of a whip-in, a mid-shot, and the loop seam.
- [ ] No watermark / brand tag / channel bug anywhere: only subtitles and story text.
- [ ] Characters fill the frame (a two-shot at ~56-62% of stage height, a solo at ~70%) - not tiny figures in an empty room.
- [ ] Graphic-only beats (`focus: "none"`) are composed, not empty: headline + graphic + chapter bar, caption running and never colliding with the art.

## Style (`--style`)
- [ ] `STYLE` in `src/scenesConfig.ts` matches the requested preset, and every shot's palette/backdrop comes from that preset's family.
- [ ] The scene sheet's master prompts and `L11 STYLE` / `L12 NEGATIVE` carry the style's art direction, not the default anime line.
- [ ] The world reads as the style (paper tooth, ink, plate drift, halftone or drafting grid) at two different frames.
- [ ] The cast still looks like Aryan and Meera: their greens and lavenders survive the treatment - the style prints the world, not the faces.
- [ ] Captions are legible on the stock: dark ink on light stock (no grey scrim slab), white type with an ink-tinted scrim on blue print / newsprint.

## Content
- [ ] **English captions** appear in every scene (Hindi audio never removes the English line; no Hindi-only frames).
- [ ] Aryan matches locked design (jet-black hair, round silver glasses, sage-green oversize jacket, chai cup).
- [ ] Meera matches locked design (wavy dark hair, pastel-yellow hairclip, cream-lavender cardigan).
- [ ] **Motion in every scene**: pose changes between frames (breathing/gesture/walk-in/head turn), speaker's jaw moves, no frozen character.
- [ ] Secondary physics visible: blink, hair/fabric sway, steam, sweat-drop or sparkle on the relevant beat.
- [ ] Look changes across scenes: different palette and/or backdrop, camera move present.
- [ ] First 3 s are a scroll-stopping hook.
- [ ] Final frames visually match frame 0 (seamless loop).
- [ ] Key numbers/stats pop (e.g. `100x`, `5 hrs`, `₹0`).

## Visual quality
- [ ] No black/blank frames in the middle of the video (a hard cut may never start on an empty stage).
- [ ] No text overflowing the frame; captions inside the safe center-lower zone (avoid bottom ~250 px and right ~120 px).
- [ ] No distorted limbs / broken lineart; hands stay attached to sleeves and the chai cup stays upright except during a sip.
- [ ] Grain, vignette and speed lines do not crush legibility.

## Audio
- [ ] `video.mp4` has an audio stream (not silent).
- [ ] Audio language tag matches the request: `eng` by default, `hin` when Hindi was asked for.
- [ ] English subtitles are visible in every scene (audio language never removes them).
- [ ] `ffmpeg -i <track> -af volumedetect -f null -` shows `mean_volume` above ≈ -40 dB.
- [ ] VO is framed to scene start times; music bed does not drown the voice.
- [ ] If `--dual-audio` was used, `video_dual_audio.mkv` has **two** audio streams tagged `eng` and `hin`.

## Determinism
- [ ] Re-render a still at the same frame → identical pixels.
- [ ] Re-run render produces the same duration.

## Honest report
Write `REPORT.md` with: what was measured, what was visually inspected (stills), and anything not checked. Never claim a check passed unless you ran it.
