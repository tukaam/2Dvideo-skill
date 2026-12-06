import React from "react";
import { useCurrentFrame } from "remotion";

/**
 * AnimatedBackground — retro-anime gradient backdrop with:
 * - soft volumetric light beams
 * - floating bokeh particles
 * - subtle diagonal speed texture
 * Frame-driven; no CSS keyframes needed.
 */
export const AnimatedBackground: React.FC<{
  color1?: string;
  color2?: string;
  speedLines?: boolean;
  grainOpacity?: number;
}> = ({ color1 = "#ff9a9e", color2 = "#fecfef", speedLines = false }) => {
  const frame = useCurrentFrame();

  // Gentle hue drift by shifting gradient angle
  const angle = 135 + Math.sin(frame / 60) * 12;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background: `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`,
        zIndex: 0,
      }}
    >
      {/* volumetric light beams */}
      <div
        style={{
          position: "absolute",
          inset: -100,
          background:
            "conic-gradient(from 200deg at 70% 20%, rgba(255,255,255,0.28), transparent 20%, transparent 80%, rgba(255,255,255,0.18))",
          filter: "blur(30px)",
          transform: `rotate(${Math.sin(frame / 90) * 6}deg)`,
          opacity: 0.7,
        }}
      />
      {/* big soft bokeh circles */}
      {[
        { l: 12, t: 18, s: 260, o: 0.16, sp: 0.4 },
        { l: 68, t: 10, s: 180, o: 0.14, sp: 0.6 },
        { l: 80, t: 62, s: 320, o: 0.12, sp: 0.3 },
        { l: 24, t: 72, s: 220, o: 0.13, sp: 0.5 },
        { l: 48, t: 40, s: 160, o: 0.10, sp: 0.8 },
      ].map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${b.l}%`,
            top: `${b.t + Math.sin(frame / 40 + i) * 3}%`,
            width: b.s,
            height: b.s,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 70%)",
            opacity: b.o,
            filter: "blur(6px)",
            transform: `scale(${1 + Math.sin(frame / 50 + i) * 0.08})`,
          }}
        />
      ))}
      {/* diagonal speed texture */}
      {speedLines && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-linear-gradient(70deg, transparent, transparent 22px, rgba(255,255,255,0.10) 22px, rgba(255,255,255,0.10) 24px)",
            opacity: 0.5,
          }}
        />
      )}
    </div>
  );
};
