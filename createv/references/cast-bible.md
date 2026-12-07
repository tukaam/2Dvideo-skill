# Locked Channel Cast & Voice Bible (Boy + Girl Duo)

Paste relevant character block verbatim into every scene prompt. Change only action/expression, camera angle and background environment.

## CHARACTER A — "ARYAN" (The Calm Smart Strategist / Main Actor — Boy)

- **Visual Anchor Prompt:** Young Indian anime guy (22), messy jet-black hair with soft brown highlights, thin round silver glasses, wearing an oversized sage-green utility jacket over a black crew-neck tee, casually holding a warm white ceramic chai cup. Calm smirk, relaxed posture, effortless cool aura.
- **AI Video / Image Lock:** `[Insert Aryan Reference Image / LoRA / Seed ID]`
- **Voice (EN & HI):** Smooth, witty, slightly sarcastic baritone — calm, unhurried "cheat-code mentor" delivery.
- **TTS ID:** `[Insert Male AI Voice ID]`
- **Caption colour:** white + **mint-cyan** (`#3dfff0`) highlights.

## CHARACTER B — "MEERA" (The Chaotic Overthinker / "Hard Way" Victim — Girl)

- **Visual Anchor Prompt:** Young Indian anime girl (21), shoulder-length dark wavy hair with a pastel yellow hairclip, expressive dark brown eyes, wearing a cozy oversized cream-and-lavender cardigan over a white top, holding a notebook or laptop. Highly expressive — dramatic anime panic faces, stressed sweat-drops, sudden excited sparkles when she learns the smart trick.
- **AI Video / Image Lock:** `[Insert Meera Reference Image / LoRA / Seed ID]`
- **Voice (EN & HI):** Energetic, expressive, fast-talking mezzo-soprano — dramatic comedic panic shifting into impressed curiosity.
- **TTS ID:** `[Insert Female AI Voice ID]`
- **Caption colour:** white + **pastel-yellow/coral** (`#ffd27a`) highlights.

## Runtime implementation (single source of truth)

| Character | Runtime file | Design + motion |
|---|---|---|
| Aryan (host) | `template/assets/HeroCharacter.tsx` | `src/components/ChaiActor.tsx` |
| Meera | `template/assets/Meera.tsx` | `src/components/Meera.tsx` |

Both components are SVG, fully frame-driven (no CSS animation, no random seeds): breathing + sway, blink (offset between the two), head turns, jaw/lip movement while speaking, 7 hand gestures (`idle`, `point`, `sip`, `wave`, `shrug`, `hold`, `think`), walk-in/out with step bob, hair/cardigan/jacket hem sway, chai steam, sweat-drops and sparkles. The scene passes `expression`, `gesture`, `speaking`, `enter` and position; the artist never redraws the cast per scene.

Two things sit *around* the cast rather than inside it:

- **`src/motion/motionContext.tsx`** — the characters read `useSteppedFrame()` instead of `useCurrentFrame()`, so a scene can hold the whole cast to `--anim twos` (15 drawings/s) or `threes` (10 drawings/s) without any character code changing.
- **`src/components/Motion.tsx`** — `Smear` stretches the cast for exactly 1 frame on the fastest part of a move, `ImpactFrame` adds the 1–2 frame invert + focus-line punctuation, `WhipIn` pans the shot in over 6 frames. All of it is gated by `src/motion/timing.ts`, which also supplies the acting beat (anticipation → action → overshoot → settle) used per shot.

## Aesthetic (every scene)

90s retro anime + Makoto Shinkai lighting; crisp cel-shaded 2D lineart; soft volumetric light beams; vibrant pastel/neon contrast; subtle film grain; expressive anime faces; clean **9:16 vertical** framing.

The world adapts per scene from `src/theme.ts` (10 palettes) and `src/components/Backdrop.tsx` (8 scenographies: studio, room, city, transit, rooftop, space, grid, paper), while the two locked designs above never change.

## Negative prompt (guardrails)

`no 3D CGI render, no photorealistic look, no distorted hands, no extra limbs, no blurry lineart, no inconsistent character design, no watermark, no illegible text`
