# /createv — QA Checklist (verification gate)

Run after the master render. Report only what you measured or opened.

## File & format
- [ ] MP4 exists at `out/<slug>/video.mp4` and is non-empty (> 500 KB).
- [ ] Resolution exactly **1080×1920**.
- [ ] Frame rate **30 fps**.
- [ ] Duration **35–40 s**.
- [ ] Codec **H.264 / yuv420p**.

## Content
- [ ] **Both** English and Hindi captions appear in every scene.
- [ ] Aryan matches locked design (jet-black hair, round silver glasses, sage-green oversize jacket, chai cup).
- [ ] Meera matches locked design (wavy dark hair, pastel-yellow hairclip, cream-lavender cardigan).
- [ ] First 3 s are a scroll-stopping hook.
- [ ] Final frames visually match frame 0 (seamless loop).
- [ ] Key numbers/stats pop (e.g. `100x`, `5 hrs`, `₹0`).

## Visual quality
- [ ] No black/blank frames in the middle of the video.
- [ ] No text overflowing the frame; captions inside the safe center-lower zone (avoid bottom ~250 px and right ~120 px).
- [ ] No distorted limbs / broken lineart.
- [ ] Grain and vignette do not crush legibility.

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
