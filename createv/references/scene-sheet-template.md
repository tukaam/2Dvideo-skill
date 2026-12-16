# Scene-by-Scene 2D Anime Prompt Sheet — Template

Fill one block per shot. **4 s per shot, 60 s minimum = 15 shots** (the 10 story
beats plus 5 bridge beats), 90 s = 23 shots (92 s). Mirror Scene 01 framing in the final
shot for a seamless loop.

---

## Scene NN: TITLE (0:SS–0:SS | N.Ns)

- **Timestamp & Duration:** 0:SS–0:SS | N.Ns
- **Voiceover / Audio Sync:** `[SPEAKER]` line + *SFX cue*
- **Camera & Motion Direction:** shot type, lens angle, explicit movement
- **Timing:** drawing rate (`on ones`/`on twos`/`on threes`) · hit point · impact frame? · whip-in?
- **Enhancement Layers (stack):**
  - `L1 SUBJECT` — beat name + role
  - `L2 CAST` — the video's resolved Aryan + Meera descriptor (house look or custom), or "none this beat"
  - `L3 WORLD` — backdrop + palette + the style's art direction
  - `L4 DEPTH` — haze value + camera move
  - `L5 ATMOSPHERE` — dust / petals / rain / embers
  - `L6 FOREGROUND` — bokeh / dust / sparks in front of the lens
  - `L7 LIGHT` — bloom + halation numbers
  - `L8 GRADE` — warm / cool / neon / noir + vignette + grain
  - `L9 STAGING` — who is framed, expressions, gestures
  - `L10 TIMING` — anticipation / action / settle / impact / whip
  - `L11 STYLE` — the style preset's art direction (e.g. `sumi-e ink wash on rice paper…`)
  - `L12 NEGATIVE` — style avoid-list + no 3D CGI, no distorted hands, no extra limbs…
- **Master 2D Prompt:** *Subject + the video's cast descriptor + action/expression + background + lighting/colour palette + the style's art direction + 9:16 vertical*
- **Negative Prompt:** *no 3D CGI, no distorted hands, no extra limbs, no blurry lineart, ...*

---

## Default 15-shot canvas (60 s)

| # | Name | Start | Dur | Speaker | Purpose |
|---|---|---|---|---|---|
| 01 | The Hook | 0:00 | 4 s | MEERA | mid-chaos gag + scroll-stopper |
| 02 | The Hard Way | 0:04 | 4 s | MEERA | one person grinding manually |
| 03 | The Cost | 0:08 | 4 s | MEERA | the bill for doing it the hard way |
| 04 | 4th-Wall Pause | 0:12 | 4 s | ARYAN | snap + chai sip, shift the frame |
| 05 | Smart Shift | 0:16 | 4 s | ARYAN | reveal the smart alternative |
| 06 | Individual Win | 0:20 | 4 s | MEERA | money/time/stress saved |
| 07 | Proof | 0:24 | 4 s | ARYAN | before/after, measured |
| 08 | Scale | 0:28 | 4 s | ARYAN | the same fix across a hundred people |
| 09 | Countdown Setup | 0:32 | 4 s | ARYAN | punchline setup |
| 10 | Loop & Chibi | 0:36 | 4 s | ARYAN | deadpan line that loops to Scene 01 |
| 11–15 | **Bridge beats** | 0:40–0:56 | 4 s each | alternating | seeded between the ten beats by the generator |

Bridge beats come from `BRIDGES` in `scripts/createv.mjs` and are real beats (their
own palette, backdrop, camera, particles and timing), not padding. For a 60 s cut
the five bridges land between story beats; for 90 s, more are woven in and repeated
roles rotate their look.

Adjust titles/actions to the topic, but keep the **structure and timing**.
