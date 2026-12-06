import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

/**
 * SpeedLines — radial manga speed-lines that emanate from screen center.
 * Intensity 0..1 controls opacity; lines slowly rotate.
 */
export const SpeedLines: React.FC<{
  intensity?: number;
  color?: string;
  count?: number;
  spinSpeed?: number;
}> = ({ intensity = 0.35, color = "#ffffff", count = 14, spinSpeed = 2 }) => {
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
        zIndex: 8,
        opacity,
        transform: `rotate(${rotation}deg)`,
      }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const angle = (360 / count) * i;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: "160%",
              height: 8,
              marginTop: -4,
              background: `linear-gradient(90deg, transparent 0%, ${color} 45%, ${color} 55%, transparent 100%)`,
              transformOrigin: "0 50%",
              transform: `rotate(${angle}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * VignetteGlow — dark radial vignette + colored corner glow.
 */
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

/**
 * FilmGrain — subtle animated grain overlay for anime texture.
 */
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const frame = useCurrentFrame();
  // shift grain position each frame for shimmer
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
