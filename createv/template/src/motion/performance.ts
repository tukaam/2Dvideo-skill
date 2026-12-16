/**
 * performance.ts — what the cast *does* during a shot, not just where it sits.
 *
 * A 4 second shot with one held pose is a still image with a caption on it. This
 * file gives every shot a performance: the arm swings from its rest pose into the
 * gesture with a wind-up, an overshoot and a settle; the body hops and squashes on
 * the hit; the head looks at the person being addressed; long holds get a second,
 * smaller "reprise" beat so the pose is never frozen.
 *
 * Everything is a pure function of (local frame, hit frame, energy), so a render
 * stays deterministic and any frame can be inspected alone.
 */

import { actingBeat, clamp01, easeOutCubic, lerp, rnd } from "./timing";

export interface Perf {
  /** 0.7 (calm) … 1.6 (hype) — scales speed, hop height and overshoot */
  energy: number;
  /** local frame inside the shot */
  lf: number;
  /** local frame the action lands on */
  hit: number;
  /** shot length in frames (used to schedule a second beat late in long shots) */
  duration?: number;
}

/**
 * Local frame of the second, smaller beat in long shots (the camera cut-in and
 * the cast's reprise). Returns null when the shot is too short to need one.
 */
export function secondBeat(hit: number, duration?: number): number | null {
  if (!duration || duration <= 100) return null;
  return Math.round(hit + (duration - hit) * 0.42);
}

/** Gestures that should keep oscillating after they land (a wave keeps waving). */
const LOOPING = new Set(["wave"]);

/**
 * Arm (and, for some gestures, torso) swing for this shot.
 *
 * `rest` is where the limb starts on frame 0; `target` is the pose the gesture
 * wants. The return value is the angle to draw — negative values are the
 * anticipation (the limb travels the *other* way first).
 */
export function armPerformance(
  gesture: string,
  rest: number,
  target: number,
  { lf, hit, energy }: Perf
): { angle: number; landed: number } {
  const e = Math.max(0.6, energy);
  /* Heavy gestures (sip, think) take longer to get there than a poke. */
  const heavy = gesture === "sip" || gesture === "think";
  const action = Math.round((heavy ? 14 : 9) / e);
  const anticFrames = Math.max(2, Math.round((heavy ? 6 : 5) / e));
  const k = actingBeat(lf, hit, action, {
    anticipation: 0.26,
    overshoot: heavy ? 0.08 : 0.18,
    anticFrames,
    settleFrames: 6,
  });
  let angle = lerp(rest, target, k);

  /* Reprise: after the pose lands, a small second beat keeps it alive. A held
     arm that never moves again reads as a rendering freeze. */
  const landedAt = hit + action;
  if (lf > landedAt + 4) {
    const t = (lf - landedAt - 4) / 28;
    angle += Math.sin(t * Math.PI * 2) * (heavy ? 2.6 : 6) * e;
  }

  if (LOOPING.has(gesture) && lf > landedAt) {
    /* Waving is an oscillation, not a static raised arm. */
    angle += Math.sin((lf - landedAt) / 3.4) * 17 * clamp01((lf - landedAt) / 6);
  }

  return { angle, landed: clamp01((lf - hit) / Math.max(1, action)) };
}

/**
 * Body performance: a small hop into the hit, a squash on the landing, a lean
 * through the beat and a settle wobble afterwards.
 */
export function bodyPerformance({ lf, hit, energy, duration }: Perf, opts: { hop?: number; lean?: number } = {}) {
  const e = Math.max(0.6, energy);
  const hopAmp = (opts.hop ?? 34) * e;

  /* two hops per long shot: the main hit, plus a smaller reprise late in the
     shot so an 80-frame hold is never a still frame */
  const beats = [hit];
  const second = secondBeat(hit, duration);
  if (second !== null) beats.push(second);

  let hop = 0;
  let squash = 0;
  beats.forEach((b, i) => {
    const amp = i === 0 ? hopAmp : hopAmp * 0.6;
    const j0 = b - 4;
    const jt = clamp01((lf - j0) / 18);
    if (lf >= j0 && jt < 1) hop += -Math.sin(Math.PI * jt) * amp;
    const land = j0 + 18;
    const lt = clamp01((lf - land) / 9);
    if (lf >= land && lt < 1) squash += Math.sin(Math.PI * lt) * (i === 0 ? 0.1 : 0.065) * e;
  });

  /* lean into the action, then a slow counter-lean */
  const leanK = actingBeat(lf, hit - 2, Math.round(10 / e), { anticipation: 0.12, overshoot: 0.22 });
  const lean = lerp(0, opts.lean ?? 4, leanK);

  return { hop, squash, lean };
}

/** Slow side-to-side weight shift. Small, but it is what makes a held pose read
 *  as a character standing there rather than a pasted image. */
export const weightShift = (frame: number, amp = 13) => Math.sin(frame / 44) * amp;

/** A punchy camera pulse: snaps in on the hit, decays over ~14 frames. */
export function cameraPunch(lf: number, hit: number, energy = 1): number {
  const t = (lf - hit) / 14;
  if (t < 0 || t > 1) return 0;
  return Math.pow(1 - t, 2.2) * 0.065 * Math.max(0.6, energy);
}

/** Deterministic impact shake, 6 frames, decaying. Pixel offsets, not a blur. */
export function cameraShake(lf: number, hit: number, energy = 1, amp = 13): { x: number; y: number } {
  const t = (lf - hit) / 7;
  if (t < 0 || t > 1) return { x: 0, y: 0 };
  const k = Math.pow(1 - t, 2) * amp * Math.max(0.6, energy);
  return { x: (rnd(lf) - 0.5) * 2 * k, y: (rnd(lf + 91) - 0.5) * 2 * k };
}

/** Head turn toward a partner: 0 = straight ahead, ±1 = full profile. */
export function lookAt(lf: number, hit: number, toward: -1 | 0 | 1): number {
  if (toward === 0) return 0;
  const t = easeOutCubic(clamp01((lf - (hit - 16)) / 14));
  return toward * t;
}
