import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, easeOutCubic, isImpactFrame, isSmearFrame, rnd } from "../motion/timing";

/**
 * Motion.tsx — animation primitives that behave like drawn animation instead of
 * like CSS transitions.
 *
 * Everything here is frame-driven (no CSS keyframes), so two renders of the same
 * project are identical and any frame can be inspected on its own.
 */

/* ------------------------------------------------------------- entrances */
/** Fade + rise + scale, spring-driven. The workhorse for anything entering. */
export const Entrance: React.FC<{
  delay?: number;
  rise?: number;
  from?: number;
  damping?: number;
  stiffness?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, rise = 36, from = 0.94, damping = 22, stiffness = 130, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping, stiffness } });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [rise, 0])}px) scale(${interpolate(
          p,
          [0, 1],
          [from, 1]
        )})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Word-by-word reveal. Words, not letters — letters read as a screensaver. */
export const WordReveal: React.FC<{
  text: string;
  delay?: number;
  per?: number;
  style?: React.CSSProperties;
}> = ({ text, delay = 0, per = 3, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.26em", ...style }}>
      {text.split(/\s+/).map((word, i) => {
        const p = spring({
          frame: frame - delay - i * per,
          fps,
          config: { damping: 20, stiffness: 160 },
        });
        return (
          <span
            key={`${word}-${i}`}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/* ----------------------------------------------------------- smear frames */
/**
 * Smear — a 1–2 frame stretch along the travel direction, the way a hand-drawn
 * fast move is drawn as one elongated silhouette.
 *
 * Not a CSS blur standing in for a smear: the shape itself is stretched and
 * squashed (volume roughly preserved), then snaps back the next frame.
 */
export const Smear: React.FC<{
  frame: number;
  hit: number;
  /** -1 travelling left, +1 travelling right */
  dir?: -1 | 1;
  /** pixels of travel the smear covers */
  travel?: number;
  len?: number;
  /** transform-origin X in % — set to the character's own centre so the stretch
      happens around the character instead of around the edge of the stage */
  originX?: number;
  /** optional second beat (the mid-shot cut-in) that gets its own 1-frame smear */
  hit2?: number | null;
  children: React.ReactNode;
}> = ({ frame, hit, dir = 1, travel = 90, len = 1, originX = 50, hit2 = null, children }) => {
  const active = isSmearFrame(frame, hit, len) || (hit2 !== null && isSmearFrame(frame, hit2, len));
  if (!active) return <>{children}</>;
  const sx = 1 + Math.min(0.6, travel / 260);
  const sy = 1 - Math.min(0.14, travel / 900);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        /* stretch along the travel axis, squash across it, and anchor the
           stretch on the character itself so a smear never slides the cast out
           of frame */
        transform: `translateX(${dir * travel * 0.3}px) scaleX(${sx}) scaleY(${sy})`,
        transformOrigin: `${originX}% 72%`,
        filter: "blur(0.4px)",
      }}
    >
      {children}
    </div>
  );
};

/**
 * ImpactFrame — the single-frame "sakuga" punctuation: an inverted frame plus
 * wedges of focus lines (集中線) bursting from the subject.
 *
 * 2 frames maximum. Held longer it stops reading as impact and starts reading as
 * a broken render.
 */
export const ImpactFrame: React.FC<{
  frame: number;
  hit: number;
  color?: string;
  len?: number;
  cx?: string;
  cy?: string;
  invert?: boolean;
}> = ({ frame, hit, color = "#ffffff", len = 2, cx = "50%", cy = "46%", invert = true }) => {
  if (!isImpactFrame(frame, hit, len)) return null;
  const age = frame - hit;
  const life = 1 - age / Math.max(1, len);

  const wedges = 28;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}>
      {invert && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#ffffff",
            mixBlendMode: "difference",
            opacity: 0.4 * life,
          }}
        />
      )}
      <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: wedges }).map((_, i) => {
          const a = (i / wedges) * Math.PI * 2 + rnd(i) * 0.08;
          /* start outside the cast silhouette so the burst frames the faces
             instead of scribbling over them */
          const inner = 430 + rnd(i + 7) * 210;
          const outer = 1500;
          const w = 0.006 + rnd(i + 13) * 0.014;
          const x0 = 540 + Math.cos(a) * inner;
          const y0 = 960 + Math.sin(a) * inner;
          const x1 = 540 + Math.cos(a - w) * outer;
          const y1 = 960 + Math.sin(a - w) * outer;
          const x2 = 540 + Math.cos(a + w) * outer;
          const y2 = 960 + Math.sin(a + w) * outer;
          return (
            <polygon
              key={i}
              points={`${x0},${y0} ${x1},${y1} ${x2},${y2}`}
              fill={color}
              opacity={0.34 * life}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          width: `${14 + (1 - life) * 8}%`,
          aspectRatio: "1",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color}55 0%, transparent 66%)`,
          mixBlendMode: "screen",
          opacity: 0.45 * life,
        }}
      />
    </div>
  );
};

/**
 * MotionTrail — afterimages of the previous poses, for a zip/dash. 2–4 ghosts,
 * unevenly spaced (even spacing reads as a blinking A-B-A).
 */
export const MotionTrail: React.FC<{
  frame: number;
  hit: number;
  /** frames the trail lives for after the hit */
  life?: number;
  ghosts?: number;
  dx?: number;
  dy?: number;
  children: React.ReactNode;
}> = ({ frame, hit, life = 6, ghosts = 3, dx = -46, dy = 0, children }) => {
  const age = frame - hit;
  if (age < 0 || age > life) return <>{children}</>;
  const fade = 1 - age / life;
  return (
    <>
      {Array.from({ length: ghosts }).map((_, i) => {
        const k = i + 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              opacity: fade * (0.34 / k),
              transform: `translate(${dx * k}px, ${dy * k}px)`,
              filter: "blur(1.5px)",
              pointerEvents: "none",
            }}
          >
            {children}
          </div>
        );
      })}
      {children}
    </>
  );
};

/* -------------------------------------------------------------- camera FX */
/**
 * WhipIn — a 4–6 frame pan+blur at the head of a shot. Replaces the hard cut
 * between beats with something that carries motion across the edit.
 */
export const WhipIn: React.FC<{
  frame: number;
  duration?: number;
  dir?: -1 | 1;
  children: React.ReactNode;
}> = ({ frame, duration = 6, dir = 1, children }) => {
  const t = clamp01(frame / Math.max(1, duration));
  if (t >= 1) return <>{children}</>;
  const eased = easeOutCubic(t);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        /* scale up a little while panning so the whip never exposes the frame
           background at the trailing edge */
        transform: `translateX(${dir * (1 - eased) * 22}%) scale(${1 + (1 - eased) * 0.16})`,
        filter: `blur(${(1 - eased) * 7}px)`,
      }}
    >
      {children}
    </div>
  );
};

/**
 * WhipOut — the mirror of WhipIn at the tail of a shot: the last few frames pan
 * and blur toward the incoming beat, so a cut lands with momentum instead of a
 * slideshow flip. Skipped on the final shot so the loop seam stays clean.
 */
export const WhipOut: React.FC<{
  /** frames remaining in the shot (0 on the last frame) */
  remaining: number;
  duration?: number;
  dir?: -1 | 1;
  children: React.ReactNode;
}> = ({ remaining, duration = 4, dir = 1, children }) => {
  const t = clamp01(1 - remaining / Math.max(1, duration));
  if (t <= 0) return <>{children}</>;
  const eased = t * t;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translateX(${-dir * eased * 16}%) scale(${1 + eased * 0.12})`,
        filter: `blur(${eased * 6}px)`,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Hold — a "moving hold": a long pose that drifts instead of freezing.
 * Used on still beats so nothing on screen is ever dead still.
 */
export const Hold: React.FC<{
  frame: number;
  amp?: number;
  period?: number;
  rotate?: number;
  children: React.ReactNode;
}> = ({ frame, amp = 4, period = 70, rotate = 0.3, children }) => {
  const y = Math.sin((frame / period) * Math.PI * 2) * amp;
  const r = Math.sin((frame / (period * 1.37)) * Math.PI * 2) * rotate;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${y}px) rotate(${r}deg)` }}>
      {children}
    </div>
  );
};
