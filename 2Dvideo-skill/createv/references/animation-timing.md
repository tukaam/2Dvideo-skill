# Animation timing — the craft layer

This is the file that decides *when* things move, as opposed to what moves. It is
the difference between a video that looks like animated slides and one that looks
drawn.

Everything below is implemented as pure functions of the frame number in
`template/src/motion/timing.ts` and `template/src/components/Motion.tsx`, so a
render is deterministic and any frame can be inspected on its own.

## The acting beat (every shot gets one)

```
thought → anticipation → action → overshoot → settle
```

| Phase | What it is | In this project |
|---|---|---|
| **Thought** | eyes move to the target 2–3 frames before the head does | expression + gesture change on the same beat, eyes lead via the existing head-turn |
| **Anticipation** | a wind-up *opposite* to the move | `actingBeat()` dips to −18% before frame `start` |
| **Action** | the move itself, decelerating into the target | `easeOutQuint` over `actionFrames` |
| **Overshoot** | extremities pass the target | +8% past 1.0 |
| **Settle** | damped return to the pose | `easeOutCubic` over `settleFrames` |

Frame budgets at 30 fps (scale ×1.25 from the classic 24 fps table):

| Action | Frames | Notes |
|---|---|---|
| fast reaction / impact | 2–4 | shock, hit, snap |
| normal gesture | 8–12 | point, wave, shrug |
| heavy effort | 16–24 | lifting, pushing, standing up |
| readable pose hold | 6–12 | minimum time for an attitude to read |
| readability floor | 3 | shorter than this is invisible |

Anything under 160 ms does not get a wind-up, and anything under 120 ms lands
without an overshoot — there is no time for either to read.

## Smear frames

A smear is **one frame** (two at most) where the moving shape is stretched along
its travel path instead of being blurred. It exists to connect two poses that are
too far apart for the eye to follow.

Rules enforced by the code:

- `isSmearFrame()` returns true for at most 2 frames. Held longer, it stops
  reading as speed and starts reading as a broken shape.
- Two smears per shot at most: one on the acting move (`Smear`) and one on the
  mid-shot camera cut-in (`Smear hit2` at `secondBeat(hit, duration)`).
- The stretch is along the travel axis, with a matching squash across it, so the
  volume stays roughly constant.
- The anchor is the *trailing* edge, so the face does not distort.
- It is never used on dialogue. Speech gets overlap and holds, not smears.

## Impact frames

One or two frames on the beat's hit point: an optional invert pass plus focus
lines (集中線) radiating outward.

- The wedges start **outside the cast silhouette** (430–640 px from centre) so the
  burst frames the faces instead of drawing over them.
- Only `hook`, `count`, `win`, `truth`, `loop`, `proof` get one — a video where
  every beat is an impact has no impacts.
- Two frames maximum. It is punctuation, not a filter.

## Drawing on twos / threes

Hand-drawn anime is usually 8–12 drawings a second inside a 24 (or 30) fps
container. The cast can be held to that rate while the camera, captions, particles
and grade keep moving at full frame rate — exactly how a real shot is filmed.

| Mode | Drawings/s at 30 fps | Feels like |
|---|---|---|
| `smooth` (default) | 30 | modern web motion |
| `twos` | 15 | TV anime |
| `threes` | 10 | limited animation, Pencilmation, early TV |

Set with `--anim smooth|twos|threes|auto`. `auto` picks per genre:
`story`/`myth`/`motivation`/`listicle` → twos, `quote` → threes, everything else →
smooth.

Implementation: characters read `useSteppedFrame()` from
`src/motion/motionContext.tsx`, which quantises the frame but leaves everything
else alone. No character component needs to know about it.

## The performance (what the cast does, per shot)

A pose that simply exists for four seconds is a still image. Every shot is built
as a performance, in `src/motion/performance.ts`:

| Beat | What happens |
|---|---|
| Rest | the arm hangs, the body breathes, the weight shifts ±9 px |
| Anticipation | the arm travels *the other way* for 2–6 frames |
| Action | the arm swings into the gesture in 9 frames (14 for sip/think) |
| Overshoot | it passes the pose by 6–12% and settles |
| Hop | the body jumps 26 px into the hit, lands, squashes 7% |
| Reprise | after ~30 frames a second, smaller beat keeps the pose alive |
| Look | the head turns toward the person being addressed |

The scene hands each character a **beat** (`start`, `duration`, `hit`, `energy`,
`partner`) through `BeatProvider`; the character does the rest. `energy` comes
from the narrative role — a hook or countdown performs at 1.5, a quiet pause at
0.85 — and scales the speed, the hop and the camera punch together, so an
exciting beat is faster in every department at once.

Everything around the cast moves too: `BeatGraphics.tsx` gives each role moving
furniture (chevrons on a hook, a grinding cog on the cost, coins on a win, a
"MYTH" stamp on the truth beat, a swinging arrow on the shift).

## Camera language

The camera is part of the acting, not a backdrop:

| Move | Where it comes from | What it does |
|---|---|---|
| **Beat hit** (global `hit`) | `BeatProvider` exposes the beat's hit frame to every layer | the camera punches in (+4.5%, scaled by `energy`) and shakes for 6 frames at the hit, on top of its own push/pull |
| **Whip-in** | `WhipIn` in `Scene.tsx` | every cut opens on a 5–6 frame whip pan: ~22% travel, 16% scale-up, blur 7 px → 0, so the first frames smear into the new shot |
| **Whip-out** | `WhipOut` in `Scene.tsx` | every shot except the last pans and blur-exits in its last 5–6 frames, cutting on a moving frame |
| **Second beat (cut-in)** | `secondBeat(hit, duration)` in `motion/performance.ts` | shots longer than ~3 s get a mid-shot cut-in: the camera jumps +8.5% scale with a small sideways kick, a 1-frame smear (`Smear hit2`) covers the jump, then it settles — the shot changes angle without a new scene |
| **Light sweep** | `LightSweep` in `Vfx.tsx` | a soft diagonal light band crosses the frame once per shot near the hit, giving the stage a moving light source |
| **Shot size** | `CLOSE_ROLES` / `WIDE_ROLES` in `Scene.tsx` | `hook`, `win`, `pause`, `truth`, `count`, `loop` frame closer; `scale`, `ask`, `cost` pull wider — so consecutive shots alternate size |
| **Handheld air** | camera transform in `Scene.tsx` | two low-frequency sines on every move, so nothing sits on an exact axis |

## Beats without the cast

Three roles (`truth`, `proof`, `count`; `CAST_FREE_ROLES` in `createv.mjs`) are generated with `focus: "none"`. They
are not a stage with nobody on it: `src/components/KineticScene.tsx` composes
them as motion design, so a chart or a countdown reads better than two people
describing it — and the cast's return in the next shot feels like an entrance.

| Element | Rule |
|---|---|
| Headline | slams in 0.74 → 1.0 scale with overshoot over ~9 frames, then drifts |
| Graphic | builds on the hit: bars grow, cards slide in, the stamp lands from 2.8× |
| Rings | three rings expand from the centre across the shot, fading as they grow |
| Chapter bar | a hairline at the top edge fills with the shot's progress |
| Wipe | one diagonal light band crosses the frame in the first ~30% |
| Caption | unchanged — English subtitles run through every shot |

`--all-cast` turns this off and keeps both characters in every shot.

## Holds
A long pose is never frozen — it *drifts* ("moving hold"). `Hold` in
`Motion.tsx` adds a slow sine on Y and a fraction of a degree of rotation, and the
characters already breathe and sway. A dead-still frame reads as a rendering
freeze.

## Rig joints (why the arms stay attached)

A limb that only rotates at its outer edge opens a seam against the body the
moment it swings — the arm reads as a floating tube. In `ChaiActor.tsx` and
`Meera.tsx` both shoulder pivots sit **inside** the jacket/cardigan silhouette
and the sleeve is a round-capped stroke starting at that pivot, so the joint
stays enclosed at every angle (wave −122°, point −46°, sip +120°). No shoulder
pad circle is needed: a real seam-hiding shape at a frame edge always reads as a
stuck-on ball rather than fabric.

## Entrances and exits

- Entrances animate 2–3 properties together (opacity + Y + scale), spring-driven.
- Exits are faster than entrances and never overshoot.
- Stagger is 3–4 frames for words, 4–5 for cards, 6 for big blocks.
- Whip pan: 6 frames in (`WhipIn`) and 6 frames out (`WhipOut`, all shots but the last), ~22% travel, 7 px → 0 blur, the cut hidden inside the blur.

## The enhancement layer stack

Every shot is composited in this order. Each layer is frame-driven CSS — no image
assets, no randomness at render time.

```
backdrop → style ground → depth haze → story decor / VFX → cast
→ foreground bokeh → atmosphere particles → style finish → bloom
→ colour grade → vignette → halation → grain → captions
→ style frame (fixed to the screen)
```

| Layer | File | Effect |
|---|---|---|
| style ground | `components/StyleLayer.tsx` (`variant="ground"`) | paper stock, ink duotone, second plate, halftone — under the cast; `anime` draws none |
| depth haze | `components/Layers.tsx` → `DepthHaze` | separates cast from world, thicker on city/space/transit |
| atmosphere | `Atmosphere` | dust, petals, rain, embers |
| foreground | `Foreground` | bokeh, dust, sparks *in front of* the cast |
| style finish | `components/StyleLayer.tsx` (`variant="finish"`) | plate drift, light overprint, grain, vignette, ink edge — over the cast, moves with the camera |
| bloom | `LightBloom` | breathing highlight bloom, stronger on win/hook beats |
| grade | `ColorGrade` | warm / cool / neon / noir |
| halation | `Halation` | warm highlight bleed |
| grain | `components/Vfx.tsx` → `FilmGrain` | 5% |
| style frame | `components/StyleLayer.tsx` (`variant="frame"`) | border, cartouche, crop marks, masthead, title block — outside whip and camera |

In the print-stock styles (`lightCaption: true` — ink wash, ukiyo-e, riso, newsprint)
the lens stack (bloom, grade, vignette glow, halation) is skipped and haze, sunbeams,
light sweep, foreground and atmosphere are reduced, so the frame reads as printed
paper. Captions then print in dark ink instead of white-on-scrim.

The generator picks all of these per beat in `layersFor()` and prints them as
`L4`–`L8` of the scene prompt, so a still generator can reproduce the same look.

## Prompt layers (what the scene sheet shows)

Each beat's prompt is built as a stack rather than one run-on sentence:

```
L1 SUBJECT   beat name + role
L2 CAST      resolved Aryan / Meera descriptor for this video (or "none this beat")
L3 WORLD     backdrop + palette + style
L4 DEPTH     haze value + camera move
L5 ATMOSPHERE particle kind
L6 FOREGROUND blurred foreground kind
L7 LIGHT     bloom + halation numbers
L8 GRADE     grade + vignette + grain
L9 STAGING   who is framed + expressions + gestures
L10 TIMING   drawing rate, anticipation/action/settle, hit point, impact, whip, cut-in
L11 STYLE    the style preset's art direction
L12 NEGATIVE style avoid-list merged with the guardrails
```

The `L2 CAST` line is the look the video was given (`--cast-aryan`, `--cast-meera`,
`--cast`, `--cast-file`); with no cast flags it is the house Aryan / Meera look. A
cast-free beat (`focus: "none"`) prints `L2 CAST — none this beat: no characters in
frame, no faces, no hands.` See `cast-bible.md`.

## Credits / where this came from

The timing rules above are the ones circulating in the open animation-tooling
community; they were read, not invented here:

- Remotion's agent skills (`remotion-dev/skills`) — frame-driven motion rules,
  "never linear", stagger, exits faster than entrances, layer stack.
- `iart-ai/motion-skills` and `motion-design-skills` — the deliver-and-verify loop:
  render → freeze frames → inspect → fix → re-render.
- `seanwinslow28/code-brain` → `2d-animation-principles` — the acting beat pattern,
  the 24 fps duration table, smear taxonomy (elongated inbetween, multiples,
  compression smear), and the "a smear held longer than 1–2 frames looks like a
  mutation" rule.
- `tinyfly` cartoon-acting documentation — anticipation, overshoot/settle, overlap,
  moving holds, drawing on twos/threes.
- `canmom.art/animation/smears` and `Magic Motion Studio` — smear/impact frame
  descriptions from the anime side.
