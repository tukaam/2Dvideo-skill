import React from "react";
import { useCurrentFrame } from "remotion";
import type { Palette } from "../theme";
import { easeOutBack, clamp01, easeOutCubic } from "../motion/timing";

/**
 * BeatGraphics — the moving furniture of each beat.
 *
 * The cast performs; these shapes are the world reacting to them: coins popping
 * on a win, a chart growing on the proof beat, a "MYTH" stamp slamming down on
 * the truth beat, step cards flying in on a demo. They live behind/around the
 * cast (top band and side margins) so they never cover a face.
 *
 * Every element is a pure function of the frame, and every element *moves* —
 * nothing here is a static overlay.
 */

type Theme = Palette;

const card: React.CSSProperties = {
  position: "absolute",
  borderRadius: 22,
  background: "rgba(255,255,255,0.14)",
  border: "3px solid rgba(255,255,255,0.45)",
  boxShadow: "0 18px 40px rgba(0,0,0,0.28)",
  backdropFilter: "blur(2px)",
};

export const BeatGraphics: React.FC<{ role: string; theme: Theme; progress: number }> = ({
  role,
  theme,
  progress,
}) => {
  const frame = useCurrentFrame();
  const p = clamp01(progress);

  /* ---------------------------------------------------------------- hook */
  if (role === "hook") {
    /* three chevrons sweep in from the right and stack up, then a burst ring */
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
        {[0, 1, 2].map((i) => {
          const t = clamp01((p - i * 0.12) / 0.4);
          const x = (1 - easeOutCubic(t)) * 340;
          return (
            <svg
              key={i}
              width={150}
              height={110}
              viewBox="0 0 150 110"
              style={{
                position: "absolute",
                right: 40,
                top: `${11 + i * 9}%`,
                transform: `translateX(${x}px) rotate(${-8 + i * 4}deg)`,
                opacity: t,
              }}
            >
              <path d="M10 12 L74 55 L10 98 L34 55 Z" fill={i === 1 ? theme.highlight : theme.accent} opacity={0.9} />
            </svg>
          );
        })}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "6%",
            width: 60,
            height: 60,
            marginLeft: -30,
            borderRadius: "50%",
            border: `8px solid ${theme.highlight}`,
            transform: `scale(${0.4 + easeOutBack(clamp01(p / 0.25), 2.4) * 0.6})`,
            opacity: 0.55,
          }}
        />
      </div>
    );
  }

  /* ---------------------------------------------------------------- hard */
  if (role === "hard" || role === "cost") {
    /* a cog grinding away in the top corner — the "manual work" metaphor */
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
        <svg
          width={210}
          height={210}
          viewBox="0 0 210 210"
          style={{ position: "absolute", left: 20, top: "7%", transform: `rotate(${frame * 1.6}deg)`, opacity: 0.5 }}
        >
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <rect
                key={i}
                x={101 + Math.cos(a) * 78}
                y={101 + Math.sin(a) * 78}
                width={26}
                height={30}
                rx={6}
                fill={i % 2 ? theme.accent : theme.accent2}
                transform={`rotate(${(i / 12) * 360} ${101 + Math.cos(a) * 78} ${101 + Math.sin(a) * 78})`}
              />
            );
          })}
          <circle cx={105} cy={105} r={70} fill="none" stroke={theme.accent} strokeWidth={16} opacity={0.7} />
        </svg>
        {[0, 1, 2].map((i) => {
          const t = ((frame / 2 + i * 26) % 78) / 78;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${24 + i * 6 + Math.sin(frame / 20 + i) * 2}%`,
                top: `${26 + t * 26}%`,
                width: 12,
                height: 12,
                borderRadius: 3,
                background: theme.highlight,
                opacity: (1 - t) * 0.8,
                transform: `rotate(${frame * 2 + i * 40}deg)`,
              }}
            />
          );
        })}
      </div>
    );
  }

  /* --------------------------------------------------------------- shift */
  if (role === "shift" || role === "demo") {
    /* an arrow that swings across the frame + a bulb that pops on */
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
        <svg
          width={520}
          height={240}
          viewBox="0 0 520 240"
          style={{
            position: "absolute",
            right: -30,
            top: "8%",
            transform: `translateX(${(1 - easeOutCubic(clamp01(p / 0.55))) * 420}px)`,
            opacity: 0.75,
          }}
        >
          <path
            d="M10 120 Q200 30 430 110 L390 62 M430 110 L376 132"
            fill="none"
            stroke={theme.highlight}
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div
          style={{
            position: "absolute",
            left: "9%",
            top: `${9 + Math.sin(frame / 12) * 1.6}%`,
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: `radial-gradient(circle at 40% 35%, #fff9c4, ${theme.highlight})`,
            boxShadow: `0 0 60px ${theme.highlight}cc`,
            transform: `scale(${0.6 + easeOutBack(clamp01((p - 0.25) / 0.2), 2.2) * 0.4})`,
            opacity: p > 0.2 ? 1 : 0,
          }}
        />
      </div>
    );
  }

  /* ----------------------------------------------------------------- win */
  if (role === "win" || role === "proof") {
    const coins = 9;
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
        {Array.from({ length: coins }).map((_, i) => {
          const t = ((frame / 1.9 + i * 17) % 96) / 96;
          const x = 8 + (i * 11.4 + Math.sin(frame / 14 + i) * 2) % 84;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${x}%`,
                bottom: `${4 + t * 46}%`,
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: `radial-gradient(circle at 35% 30%, #fff6c2, ${theme.highlight})`,
                boxShadow: "0 4px 10px rgba(0,0,0,0.25)",
                transform: `rotate(${frame * 3 + i * 30}deg) scaleY(${Math.abs(Math.cos(frame / 6 + i))})`,
                opacity: 0.85 * (1 - t * 0.7),
              }}
            />
          );
        })}
      </div>
    );
  }

  /* --------------------------------------------------------------- truth */
  if (role === "truth") {
    /* a MYTH stamp slams down on the beat, then wobbles */
    const slam = clamp01((p - 0.18) / 0.14);
    const s = 1 + easeOutBack(slam, 2.6) - 1;
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none" }}>
        <div
          style={{
            ...card,
            left: "50%",
            top: "9%",
            width: 470,
            padding: "16px 0",
            textAlign: "center",
            fontFamily: "Arial Black, Arial, sans-serif",
            fontWeight: 900,
            fontSize: 92,
            letterSpacing: 8,
            color: theme.highlight,
            background: "rgba(0,0,0,0.34)",
            borderColor: theme.highlight,
            transform: `translate(-50%, 0) rotate(-11deg) scale(${slam < 0.001 ? 2.2 : s})`,
            opacity: slam > 0.001 ? 1 : 0,
            textShadow: "0 8px 24px rgba(0,0,0,0.5)",
          }}
        >
          MYTH
        </div>
      </div>
    );
  }

  /* ----------------------------------------------------------------- ask */
  if (role === "ask" || role === "scale") {
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${14 + i * 32}%`,
              top: `${10 + (i % 2) * 8}%`,
              fontFamily: "Arial Black, Arial, sans-serif",
              fontSize: 90,
              fontWeight: 900,
              color: theme.highlight,
              opacity: 0.55,
              transform: `translateY(${Math.sin(frame / 16 + i * 2) * 12}px) rotate(${Math.sin(frame / 22 + i) * 8}deg)`,
            }}
          >
            ?
          </div>
        ))}
      </div>
    );
  }

  return null;
};

export default BeatGraphics;
