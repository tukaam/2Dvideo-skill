import React from "react";
import { useCurrentFrame } from "remotion";
import type { AtmosphereKind, ForegroundKind, GradeKind, Palette } from "../theme";

/**
 * Layers.tsx — the "enhancement layer stack" that sits between the backdrop and
 * the caption. Every layer is a pure frame-driven CSS composite (no randomness,
 * no CSS animation) so the render stays deterministic.
 *
 * Draw order used by Scene.tsx:
 *   backdrop → depth haze → story decor/VFX → cast
 *   → foreground bokeh → atmosphere particles → light bloom
 *   → colour grade → vignette → halation → grain → captions
 *
 * The stack is what makes the same two characters read differently from beat to
 * beat: haze separates the cast from the world, particles give the air volume,
 * the bloom lifts the highlights and the grade sets the emotional temperature.
 */

/* ------------------------------------------------------------- utilities */
function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return hex;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Stable pseudo-random in [0,1) from an index — same value on every frame. */
function rnd(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/* ------------------------------------------------------------ depth haze */
export const DepthHaze: React.FC<{ palette: Palette; strength?: number }> = ({
  palette,
  strength = 0.32,
}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 3;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: Math.min(1, Math.max(0, strength)),
        background: `linear-gradient(0deg, ${withAlpha(palette.to, 0.55)} 0%, ${withAlpha(
          palette.to,
          0.22
        )} 34%, transparent 72%)`,
      }}
    >
      {/* two slow horizontal haze bands give the air thickness */}
      <div
        style={{
          position: "absolute",
          left: "-10%",
          right: "-10%",
          bottom: "18%",
          height: 120,
          background: `linear-gradient(90deg, transparent, ${withAlpha(palette.highlight, 0.18)}, transparent)`,
          filter: "blur(22px)",
          transform: `translateX(${drift}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "-10%",
          right: "-10%",
          bottom: "42%",
          height: 90,
          background: `linear-gradient(90deg, transparent, ${withAlpha(palette.accent, 0.12)}, transparent)`,
          filter: "blur(26px)",
          transform: `translateX(${-drift * 1.4}px)`,
        }}
      />
    </div>
  );
};

/* ----------------------------------------------------------- atmosphere */
export const Atmosphere: React.FC<{
  kind?: AtmosphereKind;
  color?: string;
  strength?: number;
}> = ({ kind = "dust", color = "#ffffff", strength = 0.55 }) => {
  const frame = useCurrentFrame();
  if (kind === "none") return null;

  const items =
    kind === "rain" ? 44 : kind === "petals" ? 16 : kind === "embers" ? 26 : 30;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: strength }}>
      {Array.from({ length: items }).map((_, i) => {
        const seed = rnd(i + 1);
        const seed2 = rnd(i + 41);
        const x = 2 + seed * 96;

        if (kind === "rain") {
          const speed = 26 + seed2 * 16;
          const y = ((frame * speed + seed * 900) % 1200) - 100;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${x}%`,
                top: y,
                width: 2,
                height: 34 + seed2 * 26,
                borderRadius: 2,
                background: `linear-gradient(180deg, transparent, ${withAlpha(color, 0.75)})`,
                transform: "rotate(9deg)",
                opacity: 0.55 + seed2 * 0.3,
              }}
            />
          );
        }

        if (kind === "petals") {
          const speed = 1.6 + seed2 * 1.4;
          const y = ((frame * speed + seed * 900) % 1100) - 60;
          const swing = Math.sin(frame / 26 + i) * 26;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `calc(${x}% + ${swing}px)`,
                top: y,
                width: 14 + seed2 * 10,
                height: 9 + seed2 * 7,
                borderRadius: "60% 20% 60% 20%",
                background: withAlpha(color, 0.7),
                transform: `rotate(${frame * 2 + seed * 360}deg)`,
                opacity: 0.55,
                filter: "blur(0.6px)",
              }}
            />
          );
        }

        if (kind === "embers") {
          const speed = 2.4 + seed2 * 2;
          const y = 110 - ((frame * speed + seed * 1100) % 1150);
          const flicker = 0.4 + Math.abs(Math.sin(frame / 9 + i)) * 0.6;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `calc(${x}% + ${Math.sin(frame / 30 + i) * 14}px)`,
                top: y,
                width: 5 + seed2 * 6,
                height: 5 + seed2 * 6,
                borderRadius: "50%",
                background: color,
                boxShadow: `0 0 12px ${color}`,
                opacity: flicker * 0.8,
              }}
            />
          );
        }

        // dust — slow floating motes
        const speed = 0.8 + seed2 * 0.8;
        const y = ((frame * speed + seed * 1100) % 1150) - 60;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `calc(${x}% + ${Math.sin(frame / 44 + i) * 10}px)`,
              top: y,
              width: 3 + seed2 * 4,
              height: 3 + seed2 * 4,
              borderRadius: "50%",
              background: color,
              opacity: (0.2 + seed2 * 0.45) * (0.6 + Math.sin(frame / 12 + i) * 0.4),
              filter: "blur(0.4px)",
            }}
          />
        );
      })}
    </div>
  );
};

/* ----------------------------------------------------------- foreground */
export const Foreground: React.FC<{
  kind?: ForegroundKind;
  color?: string;
  strength?: number;
}> = ({ kind = "bokeh", color = "#ffffff", strength = 0.5 }) => {
  const frame = useCurrentFrame();
  if (kind === "none") return null;

  if (kind === "sparks") {
    return (
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: strength }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const seed = rnd(i + 3);
          const seed2 = rnd(i + 77);
          const y = ((frame * (3 + seed * 3) + seed2 * 1200) % 1250) - 80;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${4 + seed * 92}%`,
                top: y,
                width: 4 + seed2 * 5,
                height: 4 + seed2 * 5,
                borderRadius: "50%",
                background: color,
                boxShadow: `0 0 16px ${color}`,
                opacity: 0.5 + Math.abs(Math.sin(frame / 7 + i)) * 0.5,
              }}
            />
          );
        })}
      </div>
    );
  }

  if (kind === "dust") {
    return (
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: strength }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const seed = rnd(i + 11);
          const y = ((frame * (1.4 + seed) + seed * 1200) % 1250) - 80;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${4 + seed * 92}%`,
                top: y,
                width: 10 + seed * 16,
                height: 10 + seed * 16,
                borderRadius: "50%",
                background: withAlpha(color, 0.3),
                filter: "blur(5px)",
              }}
            />
          );
        })}
      </div>
    );
  }

  // bokeh — large soft discs drifting in front of the cast
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: strength }}>
      {Array.from({ length: 9 }).map((_, i) => {
        const seed = rnd(i + 21);
        const seed2 = rnd(i + 91);
        const y = ((frame * (1.1 + seed2) + seed * 1300) % 1350) - 120;
        const size = 60 + seed * 110;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `calc(${-6 + seed * 108}% + ${Math.sin(frame / 40 + i) * 16}px)`,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: `radial-gradient(circle at 40% 36%, ${withAlpha(color, 0.5)}, ${withAlpha(
                color,
                0.06
              )} 70%, transparent 100%)`,
              filter: "blur(9px)",
            }}
          />
        );
      })}
    </div>
  );
};

/* ----------------------------------------------------------- light bloom */
export const LightBloom: React.FC<{
  palette: Palette;
  strength?: number;
  /** 0..1 normalised scene progress — the bloom breathes with the beat */
  progress?: number;
}> = ({ palette, strength = 0.4, progress = 0.5 }) => {
  const frame = useCurrentFrame();
  const pulse = 0.85 + Math.sin(frame / 34) * 0.15;
  const openness = 0.7 + Math.sin(progress * Math.PI) * 0.3;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "screen",
        opacity: Math.min(1, strength) * pulse * openness,
        background: [
          `radial-gradient(ellipse at 50% 26%, ${withAlpha(palette.highlight, 0.3)}, transparent 58%)`,
          `radial-gradient(ellipse at 78% 72%, ${withAlpha(palette.accent, 0.22)}, transparent 62%)`,
          `radial-gradient(ellipse at 18% 84%, ${withAlpha(palette.accent2, 0.16)}, transparent 60%)`,
        ].join(", "),
      }}
    />
  );
};

/* ---------------------------------------------------------- colour grade */
export const ColorGrade: React.FC<{ kind?: GradeKind; dark?: boolean; strength?: number }> = ({
  kind = "neutral",
  dark = false,
  strength = 0.55,
}) => {
  const opacity = Math.min(1, Math.max(0, strength));

  if (kind === "noir") {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "#7c7c86",
          mixBlendMode: "saturation",
          opacity: 0.85,
        }}
      />
    );
  }

  const gradients: Record<string, string> = {
    warm: `linear-gradient(160deg, ${withAlpha("#ffb347", 0.3)} 0%, transparent 48%, ${withAlpha(
      "#ff5f6d",
      0.22
    )} 100%)`,
    cool: `linear-gradient(160deg, ${withAlpha("#38bdf8", 0.26)} 0%, transparent 50%, ${withAlpha(
      "#6366f1",
      0.2
    )} 100%)`,
    neon: `linear-gradient(135deg, ${withAlpha("#ff2fb9", 0.24)} 0%, transparent 46%, ${withAlpha(
      "#22d3ee",
      0.24
    )} 100%)`,
    neutral: `linear-gradient(180deg, ${withAlpha("#ffffff", 0.05)}, transparent 40%)`,
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: gradients[kind] ?? gradients.neutral,
        mixBlendMode: dark ? "screen" : "soft-light",
        opacity,
      }}
    />
  );
};

/* -------------------------------------------------------------- halation */
export const Halation: React.FC<{ color?: string; strength?: number }> = ({
  color = "#ffd9a0",
  strength = 0.3,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "screen",
        opacity: Math.min(1, Math.max(0, strength)) * (0.8 + Math.sin(frame / 46) * 0.2),
        background: `radial-gradient(ellipse at 50% 34%, ${withAlpha(color, 0.26)} 0%, transparent 56%)`,
      }}
    />
  );
};
