import React from "react";
import { useCurrentFrame } from "remotion";

/**
 * Meera — the chaotic overthinker (SVG 2D anime character).
 * Locked design: shoulder-length dark wavy hair + pastel yellow hairclip,
 * expressive dark brown eyes, cream-lavender oversized cardigan, white top.
 *
 * Expressions: panic | focused | surprised | happy | calm
 */
interface MeeraProps {
  expression?: "panic" | "focused" | "surprised" | "happy" | "calm";
  size?: number;
  x?: number;
  y?: number;
  flip?: boolean;
}

export const Meera: React.FC<MeeraProps> = ({
  expression = "panic",
  size = 500,
  x = 0.5,
  y = 0.74,
  flip = false,
}) => {
  const frame = useCurrentFrame();

  const breathe = Math.sin(frame / 16 + 1) * 3;
  // Panic shake
  const shake = expression === "panic" ? Math.sin(frame * 1.7) * 4 : 0;
  const tilt = expression === "panic" ? Math.sin(frame / 8) * 5 : expression === "happy" ? Math.sin(frame / 14) * 3 : 0;

  // Sweat drop animation
  const sweatY = (frame % 60) / 60;

  const width = size;
  const height = size * 1.35;

  return (
    <div
      style={{
        position: "absolute",
        left: `calc(${x * 100}% - ${width / 2 + shake}px)`,
        top: `calc(${y * 100}% - ${height / 2}px)`,
        width,
        height,
        transform: `translateY(${breathe}px) rotate(${tilt}deg) scaleX(${flip ? -1 : 1})`,
        filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.32))",
        zIndex: 45,
        pointerEvents: "none",
      }}
    >
      <svg viewBox="0 0 400 540" width="100%" height="100%">
        <defs>
          <linearGradient id="cardigan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#efe6ff" />
            <stop offset="100%" stopColor="#c9b8e8" />
          </linearGradient>
          <linearGradient id="mSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f7d3b8" />
            <stop offset="100%" stopColor="#e6b492" />
          </linearGradient>
          <linearGradient id="mHair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2b2320" />
            <stop offset="100%" stopColor="#453a33" />
          </linearGradient>
        </defs>

        {/* Body / cardigan */}
        <path
          d="M118 305 Q108 305 102 338 L82 520 Q80 540 102 540 L298 540 Q320 540 318 520 L298 338 Q292 305 282 305 Z"
          fill="url(#cardigan)"
          stroke="#a992d4"
          strokeWidth="4"
        />
        {/* white top */}
        <path d="M168 312 L232 312 L240 470 L160 470 Z" fill="#ffffff" opacity="0.9" />

        {/* Neck */}
        <rect x="180" y="272" width="40" height="50" rx="16" fill="#e6b492" />

        {/* Head */}
        <ellipse cx="200" cy="192" rx="84" ry="96" fill="url(#mSkin)" stroke="#c99a78" strokeWidth="3" />

        {/* Hair — wavy, shoulder-length */}
        <path
          d="M112 200 Q98 96 200 76 Q302 96 288 200 Q300 250 292 300 Q276 250 272 210 Q252 150 200 150 Q148 150 128 210 Q124 250 108 300 Q100 250 112 200 Z"
          fill="url(#mHair)"
          stroke="#181310"
          strokeWidth="3"
        />
        {/* wavy strands */}
        <path d="M120 210 q-10 60 2 100" stroke="#2b2320" strokeWidth="4" fill="none" />
        <path d="M280 210 q10 60 -2 100" stroke="#2b2320" strokeWidth="4" fill="none" />

        {/* Hairclip — pastel yellow */}
        <g transform="translate(262 120) rotate(18)">
          <rect x="-10" y="-4" width="26" height="9" rx="4" fill="#ffe08a" stroke="#e3b84e" strokeWidth="2" />
          <rect x="-10" y="4" width="26" height="9" rx="4" fill="#ffe08a" stroke="#e3b84e" strokeWidth="2" />
        </g>

        {/* Eyes — dark brown */}
        {expression === "calm" ? (
          <g stroke="#3a2b22" strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M156 196 Q168 202 180 196" />
            <path d="M220 196 Q232 202 244 196" />
          </g>
        ) : expression === "happy" ? (
          <g stroke="#3a2b22" strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M154 200 Q168 182 182 200" />
            <path d="M218 200 Q232 182 246 200" />
          </g>
        ) : (
          <g>
            {/* big expressive eyes */}
            <ellipse cx="168" cy="196" rx="14" ry={expression === "surprised" ? 18 : 15} fill="#3a2b22" />
            <ellipse cx="232" cy="196" rx="14" ry={expression === "surprised" ? 18 : 15} fill="#3a2b22" />
            <circle cx="172" cy="190" r="5" fill="#fff" />
            <circle cx="236" cy="190" r="5" fill="#fff" />
          </g>
        )}

        {/* Brows */}
        <path d="M146 168 Q168 158 188 166" stroke="#2b2320" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M212 166 Q232 158 254 168" stroke="#2b2320" strokeWidth="4" fill="none" strokeLinecap="round" />

        {/* Mouth */}
        {expression === "panic" || expression === "surprised" ? (
          <ellipse cx="200" cy="238" rx="12" ry="15" fill="#8a4b3a" />
        ) : expression === "happy" ? (
          <path d="M182 230 Q200 248 218 230" stroke="#8a4b3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M188 236 Q200 242 212 236" stroke="#8a4b3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        )}

        {/* Blush for happy */}
        {expression === "happy" && (
          <g fill="#ff9aa2" opacity="0.5">
            <ellipse cx="150" cy="222" rx="14" ry="8" />
            <ellipse cx="250" cy="222" rx="14" ry="8" />
          </g>
        )}

        {/* Sweat drop for panic */}
        {expression === "panic" && (
          <path
            d={`M258 ${150 + sweatY * 40} q-8 14 0 20 q8 -6 0 -20 z`}
            fill="#8fd3f4"
            stroke="#5fb0d8"
            strokeWidth="2"
            opacity={0.85}
          />
        )}
      </svg>
    </div>
  );
};
