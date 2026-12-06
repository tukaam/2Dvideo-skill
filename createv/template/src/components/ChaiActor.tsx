import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

/**
 * ChaiActor — Aryan, the calm strategist (SVG 2D anime character).
 * Locked design: messy jet-black hair w/ brown highlights, thin round silver
 * glasses, oversized sage-green jacket, black tee, warm ceramic chai cup.
 *
 * Expressions: calm | smirk | glint | sip | chibi
 * Fully frame-driven via useCurrentFrame().
 */
interface ChaiActorProps {
  expression?: "calm" | "smirk" | "glint" | "sip" | "chibi";
  /** size in px (width) */
  size?: number;
  /** horizontal anchor 0..1 (default 0.5) */
  x?: number;
  /** vertical anchor 0..1 (default 0.72) */
  y?: number;
  /** show chai cup */
  withCup?: boolean;
  /** flip horizontally */
  flip?: boolean;
}

export const ChaiActor: React.FC<ChaiActorProps> = ({
  expression = "calm",
  size = 520,
  x = 0.5,
  y = 0.74,
  withCup = true,
  flip = false,
}) => {
  const frame = useCurrentFrame();

  // Subtle idle breathing
  const breathe = Math.sin(frame / 18) * 3;
  // Smirk tilt
  const tilt = expression === "smirk" || expression === "glint" ? Math.sin(frame / 22) * 2 : 0;
  // Glasses glint pulse (every ~2.5s)
  const glintPhase = (frame % 75) / 75;
  const glintOpacity = expression === "glint" || expression === "sip"
    ? Math.max(0, Math.sin(glintPhase * Math.PI)) * 0.95
    : glintPhase > 0.55 && glintPhase < 0.7
      ? 0.55
      : 0;
  // Sip: cup rises toward mouth
  const sipPose = expression === "sip" ? Math.min(1, Math.max(0, (Math.sin(frame / 30) + 1) / 2)) : 0;
  const chibi = expression === "chibi" ? 1 : 0;

  // Eye shapes
  const eyeStyle = expression === "sip" ? "closed" : expression === "chibi" ? "star" : "open";

  const width = size;
  const height = size * 1.35;

  return (
    <div
      style={{
        position: "absolute",
        left: `calc(${x * 100}% - ${width / 2}px)`,
        top: `calc(${y * 100}% - ${height / 2}px)`,
        width,
        height,
        transform: `translateY(${breathe}px) rotate(${tilt}deg) scaleX(${flip ? -1 : 1})`,
        filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.35))",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <svg viewBox="0 0 400 540" width="100%" height="100%">
        <defs>
          <linearGradient id="jacket" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8fbf8f" />
            <stop offset="100%" stopColor="#4f7d52" />
          </linearGradient>
          <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f3c9a6" />
            <stop offset="100%" stopColor="#e0a97e" />
          </linearGradient>
          <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1b1b22" />
            <stop offset="100%" stopColor="#2e2a24" />
          </linearGradient>
          <linearGradient id="cup" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffaf0" />
            <stop offset="100%" stopColor="#e8ddc7" />
          </linearGradient>
        </defs>

        {/* Body / jacket */}
        <path
          d={`M120 300 Q110 300 105 330 L85 520 Q84 540 105 540 L295 540 Q316 540 315 520 L295 330 Q290 300 280 300 Z`}
          fill="url(#jacket)"
          stroke="#2f4f33"
          strokeWidth="4"
        />
        {/* black tee */}
        <path d="M165 310 L235 310 L242 430 L158 430 Z" fill="#1b1b22" />

        {/* Neck */}
        <rect x="178" y="270" width="44" height="50" rx="16" fill="#e0a97e" />

        {/* Head */}
        <ellipse cx="200" cy="190" rx="86" ry="98" fill="url(#skin)" stroke="#b9815a" strokeWidth="3" />

        {/* Hair */}
        <path
          d="M112 185 Q108 88 200 74 Q292 88 288 185 Q286 150 262 138 Q250 176 205 168 Q168 176 150 140 Q124 150 112 185 Z"
          fill="url(#hair)"
          stroke="#0e0e12"
          strokeWidth="3"
        />
        {/* brown highlights */}
        <path d="M150 110 Q200 90 250 112" fill="none" stroke="#6b5236" strokeWidth="5" opacity="0.7" strokeLinecap="round" />
        <path d="M132 150 Q160 128 190 132" fill="none" stroke="#6b5236" strokeWidth="3.5" opacity="0.6" strokeLinecap="round" />

        {/* Glasses */}
        <circle cx="168" cy="192" r="30" fill="rgba(255,255,255,0.10)" stroke="#cfd6dd" strokeWidth="5" />
        <circle cx="232" cy="192" r="30" fill="rgba(255,255,255,0.10)" stroke="#cfd6dd" strokeWidth="5" />
        <line x1="198" y1="192" x2="202" y2="192" stroke="#cfd6dd" strokeWidth="5" />

        {/* Glasses glint */}
        {glintOpacity > 0.05 && (
          <g opacity={glintOpacity}>
            <path d="M150 178 L182 178" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
            <path d="M216 178 L248 178" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
            <circle cx="214" cy="192" r="4" fill="#ffffff" />
          </g>
        )}

        {/* Eyes */}
        {eyeStyle === "open" && (
          <g>
            <ellipse cx="168" cy="194" rx="6" ry="9" fill="#2b2b33" />
            <ellipse cx="232" cy="194" rx="6" ry="9" fill="#2b2b33" />
          </g>
        )}
        {eyeStyle === "closed" && (
          <g stroke="#2b2b33" strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M158 194 Q168 200 178 194" />
            <path d="M222 194 Q232 200 242 194" />
          </g>
        )}
        {eyeStyle === "star" && (
          <g fill="#2b2b33">
            <path d="M168 184 l4 8 8 1 -6 6 2 8 -8 -4 -8 4 2 -8 -6 -6 8 -1 z" />
            <path d="M232 184 l4 8 8 1 -6 6 2 8 -8 -4 -8 4 2 -8 -6 -6 8 -1 z" />
          </g>
        )}

        {/* Eyebrows */}
        <path d="M148 166 Q168 160 188 166" stroke="#1b1b22" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M212 166 Q232 160 252 166" stroke="#1b1b22" strokeWidth="4" fill="none" strokeLinecap="round" />

        {/* Mouth — smirk */}
        {expression === "smirk" || expression === "calm" ? (
          <path d="M182 232 Q200 244 222 230" stroke="#8a4b3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        ) : expression === "chibi" ? (
          <ellipse cx="200" cy="236" rx="14" ry="12" fill="#8a4b3a" />
        ) : (
          <path d="M184 236 Q200 228 216 236" stroke="#8a4b3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        )}

        {/* Chai cup */}
        {withCup && (
          <g
            style={{
              transform: `translateY(${sipPose * -55}px) translateX(${sipPose * -18}px)`,
            }}
          >
            {/* steam */}
            <path d="M300 360 q10 -20 0 -40 q-10 -20 0 -40" stroke="#ffffff" strokeWidth="3" fill="none" opacity={0.45 + Math.sin(frame / 10) * 0.1} strokeLinecap="round" />
            {/* cup body */}
            <path d="M270 430 L330 430 L322 500 Q321 512 310 512 L290 512 Q279 512 278 500 Z" fill="url(#cup)" stroke="#b9a98a" strokeWidth="3" />
            {/* handle */}
            <path d="M330 445 q22 2 22 24 q0 22 -22 22" fill="none" stroke="#b9a98a" strokeWidth="8" strokeLinecap="round" />
            {/* chai surface */}
            <ellipse cx="300" cy="432" rx="29" ry="7" fill="#c98a4b" />
          </g>
        )}
      </svg>
    </div>
  );
};
