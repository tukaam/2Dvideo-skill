/**
 * timing.ts — anime timing primitives.
 *
 * Everything in this file is a pure function of the frame number, so a render is
 * deterministic and any frame can be inspected in isolation.
 *
 * The vocabulary comes from hand-drawn animation, not web easing:
 *
 *   anticipation → action → overshoot → settle       (the acting beat)
 *   drawing on twos / threes                          (limited animation)
 *   smear frame                                       (1 frame, never held)
 *   impact frame                                      (1–2 frames, never held)
 *
 * Rule of thumb used by the generator and the scene compositor:
 *   fast reaction 2–4 f · normal gesture 8–12 f · heavy effort 16–24 f
 *   readability floor 3 f · a held pose drifts, it never freezes dead
 *   a smear held for more than 2 frames reads as a mutation — don't
 */

/* ------------------------------------------------------------- scalar math */
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ easing */
export const easeInQuad = (t: number) => t * t;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t: number) => t * t * t;
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Overshoots past 1 and comes back — used for pops and landings. */
export const easeOutBack = (t: number, over = 1.7) =>
  1 + (over + 1) * Math.pow(t - 1, 3) + over * Math.pow(t - 1, 2);

/** Damped settle: 1 → 0 wobble after a hit. `cycles` controls the ring. */
export const settle = (t: number, cycles = 2.2) => {
  if (t <= 0) return 1;
  if (t >= 1) return 0;
  return Math.exp(-5.5 * t) * Math.cos(t * Math.PI * 2 * cycles);
};

/* ----------------------------------------------------------- drawing rates */
export type DrawingRate = 1 | 2 | 3;

/** Quantise a frame to a drawing rate (1 = every frame, 2 = on twos, 3 = on threes). */
export const onRate = (frame: number, rate: DrawingRate = 1) =>
  rate <= 1 ? frame : Math.floor(frame / rate) * rate;

/* -------------------------------------------------------------- acting beat */
export interface ActingOpts {
  /** wind-up size, as a fraction of the move (0.15–0.25 reads best) */
  anticipation?: number;
  /** how far past the target the move travels (0.04–0.12) */
  overshoot?: number;
  /** frames of wind-up */
  anticFrames?: number;
  /** frames to settle after the overshoot */
  settleFrames?: number;
}

/**
 * Value in roughly [0, 1] for a move that starts at `start`.
 * Before `start` it dips negative (anticipation), after the action it passes 1
 * and eases back (overshoot → settle).
 *
 * Returns 0 before the wind-up and exactly 1 once settled, so callers can drive
 * position, rotation or scale with it directly.
 */
export function actingBeat(
  frame: number,
  start: number,
  duration = 10,
  opts: ActingOpts = {}
): number {
  const antic = opts.anticipation ?? 0.18;
  const over = opts.overshoot ?? 0.08;
  const anticFrames = opts.anticFrames ?? Math.min(6, Math.max(2, Math.round(duration * 0.25)));
  const settleFrames = opts.settleFrames ?? Math.max(3, Math.round(duration * 0.5));

  const windStart = start - anticFrames;
  if (frame < windStart) return 0;
  if (frame < start) {
    // wind-up: move the other way, fast at the end
    return -antic * easeInQuad((frame - windStart) / Math.max(1, anticFrames));
  }

  const actionEnd = start + duration;
  if (frame <= actionEnd) {
    const t = clamp01((frame - start) / Math.max(1, duration));
    // decelerate into the target and go slightly past it
    return lerp(0, 1 + over, easeOutQuint(t));
  }

  const t = clamp01((frame - actionEnd) / Math.max(1, settleFrames));
  return lerp(1 + over, 1, easeOutCubic(t));
}

/* ------------------------------------------------------------------ smears */
/**
 * True on the smear frame(s) of a hit. Deliberately capped at 2 frames: the
 * effect only works because it is almost subliminal.
 */
export const isSmearFrame = (frame: number, hitFrame: number, len = 1) =>
  frame >= hitFrame - (len - 1) && frame <= hitFrame;

/** True on an impact frame (the inverted / focus-line flash). */
export const isImpactFrame = (frame: number, hitFrame: number, len = 2) =>
  frame >= hitFrame && frame < hitFrame + len;

/** Where the action lands inside a shot: late enough to have setup, early enough to hold. */
export const hitFrameFor = (duration: number, at = 0.34) =>
  Math.round(duration * at);

/* ------------------------------------------------------------- idle motion */
/** Breathing / floating idle. Never let a character hold dead still. */
export const breathe = (frame: number, amp = 0.015, period = 44) =>
  1 + Math.sin((frame / period) * Math.PI * 2) * amp;

/** Slow drift for holds — a "moving hold" in animation terms. */
export const drift = (frame: number, speed = 30, amp = 3) =>
  Math.sin((frame / speed) * Math.PI * 2) * amp;

/** Stagger offset for the i-th element of a group. */
export const stagger = (i: number, per = 4) => i * per;

/** Cheap deterministic hash → [0,1). Same value on every frame. */
export function rnd(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
