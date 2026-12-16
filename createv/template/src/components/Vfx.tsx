import React from "react";
import { useCurrentFrame } from "remotion";

/**
 * Vfx.tsx — 2D anime effects library.
 *
 * Every effect is pure frame-driven SVG/CSS so it renders deterministically
 * inside Remotion (no CSS animations, no network, no random seeds).
 */

/* ------------------------------------------------------------ speed lines */
export const SpeedLines: React.FC<{
  intensity?: number;
  color?: string;
  count?: number;
  spinSpeed?: number;
  /** radial bursts out of centre, or one-directional streaks */
  direction?: "radial" | "horizontal" | "vertical" | "diagonal";
}> = ({ intensity = 0.35, color = "#ffffff", count = 14, spinSpeed = 2, direction = "radial" }) => {
  const frame = useCurrentFrame();
  const rotation = (frame * spinSpeed) % 360;
  const opacity = Math.min(1, Math.max(0, intensity));

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 2,
        opacity,
        transform: direction === "radial" ? `rotate(${rotation}deg)` : undefined,
      }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const base = (360 / count) * i;
        const angle =
          direction === "radial"
            ? base
            : direction === "horizontal"
              ? 0
              : direction === "vertical"
                ? 90
                : 45;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: direction === "radial" ? "50%" : `${(i / count) * 100}%`,
              left: direction === "radial" ? "50%" : 0,
              width: direction === "radial" ? "160%" : "100%",
              height: 6,
              marginTop: -3,
              background: `linear-gradient(90deg, transparent 0%, ${color} 38%, ${color} 62%, transparent 100%)`,
              transformOrigin: direction === "radial" ? "0 50%" : "0 50%",
              transform: `rotate(${angle}deg)`,
              opacity: 0.55 + Math.sin(frame / 12 + i) * 0.35,
            }}
          />
        );
      })}
    </div>
  );
};

/* --------------------------------------------------------------- vignette */
export const VignetteGlow: React.FC<{
  strength?: number;
  color?: string;
  pulse?: boolean;
}> = ({ strength = 0.4, color = "rgba(0,0,0,0.55)", pulse = true }) => {
  const frame = useCurrentFrame();
  const p = pulse ? Math.sin(frame / 25) * 0.06 : 0;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 55,
        background: `radial-gradient(circle at 50% 45%, transparent 42%, ${color} 100%)`,
        opacity: Math.min(1, strength + p),
      }}
    />
  );
};

/* ------------------------------------------------------------- film grain */
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const frame = useCurrentFrame();
  const ox = (frame * 37) % 200;
  const oy = (frame * 53) % 200;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 60,
        opacity,
        mixBlendMode: "overlay",
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E\")",
        backgroundPosition: `${ox}px ${oy}px`,
      }}
    />
  );
};

/* --------------------------------------------------------------- sparkles */
export const AnimeSparkles: React.FC<{
  count?: number;
  color?: string;
  /** 0..1 how strongly they twinkle */
  strength?: number;
}> = ({ count = 10, color = "#ffffff", strength = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 70 }}>
      {Array.from({ length: count }).map((_, i) => {
        const seed = i * 37.7;
        const x = 8 + ((seed * 13) % 84);
        const y = 10 + ((seed * 29) % 70) + Math.sin(frame / 34 + i) * 2.5;
        const tw = Math.max(0, Math.sin(frame / 9 + i * 1.7));
        const size = 10 + (i % 4) * 6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: size,
              height: size,
              opacity: tw * strength,
              transform: `scale(${0.5 + tw * 0.7}) rotate(${frame * 2 + i * 30}deg)`,
            }}
          >
            {/* four-point anime star */}
            <svg viewBox="0 0 24 24" width="100%" height="100%">
              <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" fill={color} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------- comedic aura */
export const DarkAura: React.FC<{ intensity?: number; color?: string }> = ({
  intensity = 0.5,
  color = "#7c3aed",
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: "18%",
        width: 760,
        height: 900,
        marginLeft: -380,
        pointerEvents: "none",
        zIndex: 2,
        background: `radial-gradient(ellipse at 50% 70%, ${color}66 0%, ${color}22 40%, transparent 70%)`,
        filter: "blur(18px)",
        opacity: intensity * (0.75 + Math.sin(frame / 9) * 0.25),
        transform: `scale(${1 + Math.sin(frame / 20) * 0.03})`,
      }}
    />
  );
};

/* ---------------------------------------------------------- impact frame */
export const ImpactFlash: React.FC<{ color?: string; frames?: number }> = ({
  color = "#ffffff",
  frames = 4,
}) => {
  const frame = useCurrentFrame();
  // First few frames of a scene pop a flash
  const first = Math.max(0, 1 - frame / frames);
  if (first <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: color,
        opacity: first * 0.85,
        pointerEvents: "none",
        zIndex: 190,
      }}
    />
  );
};

/* ------------------------------------------------------- shine / sunbeams */
export const SunBeams: React.FC<{ color?: string; intensity?: number }> = ({
  color = "#fff3c4",
  intensity = 0.35,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        inset: -140,
        pointerEvents: "none",
        zIndex: 2,
        background: `conic-gradient(from ${170 + Math.sin(frame / 80) * 10}deg at 72% 6%, ${color}cc, transparent 18%, transparent 40%, ${color}77 52%, transparent 64%)`,
        filter: "blur(26px)",
        opacity: intensity,
      }}
    />
  );
};

/* ------------------------------------------------------------ chibi burst */
export const ChibiBurst: React.FC<{ color?: string }> = ({ color = "#ffd27a" }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (360 / 12) * i + frame * 1.6;
        const r = 220 + Math.sin(frame / 8 + i) * 26;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `calc(50% + ${Math.cos((a * Math.PI) / 180) * r}px)`,
              top: `calc(55% + ${Math.sin((a * Math.PI) / 180) * r}px)`,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: color,
              opacity: 0.65 + Math.sin(frame / 6 + i) * 0.3,
            }}
          />
        );
      })}
    </div>
  );
};

/* --------------------------------------------------------- anime sweat 🌢 */
export const SweatDrop: React.FC<{ x?: number; y?: number; size?: number }> = ({
  x = 0.62,
  y = 0.24,
  size = 44,
}) => {
  const frame = useCurrentFrame();
  const t = (frame % 54) / 54;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: size,
        height: size,
        pointerEvents: "none",
        zIndex: 80,
        opacity: (1 - t) * 0.9,
        transform: `translateY(${t * 60}px) scale(${1 - t * 0.2})`,
      }}
    >
      <svg viewBox="0 0 24 32" width="100%" height="100%">
        <path d="M12 0 C12 0 24 16 24 21 A12 12 0 0 1 0 21 C0 16 12 0 12 0 Z" fill="#8fd3f4" stroke="#5fb0d8" strokeWidth="1.5" />
        <ellipse cx="9" cy="20" rx="3" ry="4" fill="#ffffff" opacity="0.7" />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------ light sweep */
/**
 * LightSweep — animated lighting that keeps every shot alive even on a held
 * pose: a soft key light drifts across the frame and a diagonal sheen passes
 * over the scene once per shot. Pure frame-driven gradients, so it costs
 * nothing and renders the same on every machine. Sits above the cast but under
 * the print finish, so it reads as light in the world, not a filter.
 */
export const LightSweep: React.FC<{
  color?: string;
  intensity?: number;
  /** 0..1 shot progress — schedules the diagonal sheen across the shot */
  progress?: number;
}> = ({ color = "#fff2d0", intensity = 0.3, progress = 0 }) => {
  const frame = useCurrentFrame();
  const gx = 50 + Math.sin(frame / 42) * 22;
  const gy = 34 + Math.cos(frame / 57) * 10;
  /* sheen crosses once, during the back half of the shot */
  const sheenT = Math.min(1, Math.max(0, (progress - 0.18) / 0.62));
  const sheenX = -70 + sheenT * 220;
  const sheenOpacity = Math.sin(sheenT * Math.PI) * 0.55;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 62% 46% at ${gx}% ${gy}%, ${color} 0%, transparent 70%)`,
          opacity: intensity * 0.55,
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "-30%",
          bottom: "-30%",
          left: `${sheenX}%`,
          width: "34%",
          background: `linear-gradient(105deg, transparent 0%, ${color} 46%, #ffffff 52%, ${color} 58%, transparent 100%)`,
          opacity: sheenOpacity * intensity * 1.1,
          mixBlendMode: "screen",
          transform: "rotate(8deg)",
          filter: "blur(14px)",
        }}
      />
    </div>
  );
};
