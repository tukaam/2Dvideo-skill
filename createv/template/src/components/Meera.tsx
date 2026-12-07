import React from "react";
import { useBeat, useSteppedFrame } from "../motion/motionContext";
import { armPerformance, bodyPerformance, lookAt, weightShift } from "../motion/performance";
import type { Gesture } from "../theme";

/**
 * Meera — the chaotic overthinker. LOCKED DESIGN:
 *   young Indian anime girl (21), shoulder-length dark wavy hair with a
 *   pastel-yellow hairclip, expressive dark-brown eyes, oversized
 *   cream-and-lavender cardigan over a white top.
 *
 * Motion: breathing, weight shift, head tilt + turn, blinking, jaw/lip
 * movement, 7 hand gestures, walk-in/out with step bob, hair + cardigan
 * sway, flying sweat-drops (panic), blush and sparkles (happy).
 */
export interface MeeraProps {
  expression?: "panic" | "focused" | "surprised" | "happy" | "calm";
  gesture?: Gesture;
  size?: number;
  /** 0..1 horizontal centre position of the character */
  x?: number;
  /** 0..1 vertical centre position of the character */
  y?: number;
  flip?: boolean;
  /** true while this character owns the current voice line (drives lip sync) */
  speaking?: boolean;
  /** 0..1 walk-in progress, 0..1 walk-out progress */
  enter?: number;
  exit?: number;
}

const CARDIGAN_LIGHT = "#efe6ff";
const CARDIGAN_DARK = "#c9b8e8";
const CARDIGAN_LINE = "#a992d4";
const SKIN = "#f7d3b8";
const SKIN_SHADE = "#e6b492";
const HAIR = "#2b2320";
const HAIR_LIGHT = "#453a33";
const CLIP = "#ffe08a";

/** Where the arm starts and where the gesture wants it to end up. */
const POSE_M: Record<Gesture, { rest: number; target: number }> = {
  idle:  { rest: 4,    target: 4 },
  sip:   { rest: 4,    target: 18 },
  point: { rest: 4,    target: 34 },
  wave:  { rest: 4,    target: 146 },
  shrug: { rest: 4,    target: 22 },
  hold:  { rest: 4,    target: 18 },
  think: { rest: 4,    target: -130 },
};

/** Smooth blink: 1 = open, 0 = closed (~5 frames every 2.8 s, offset from Aryan). */
function blinkScale(frame: number): number {
  const p = (frame + 11) % 84;
  if (p < 2 || p > 7) return 1;
  return Math.abs((p - 4.5) / 2.5);
}

export const Meera: React.FC<MeeraProps> = ({
  expression = "panic",
  gesture = "idle",
  size = 500,
  x = 0.5,
  y = 0.55,
  flip = false,
  speaking = false,
  enter = 1,
  exit = 0,
}) => {
  const frame = useSteppedFrame();
  const beat = useBeat();
  const lf = frame - beat.start;
  const energy = beat.energy;

  /* ---------------------------------------------------------- idle life */
  const breath = Math.sin(frame / 16 + 1) * 4.8;
  const sway = Math.sin(frame / 30) * 4.4;
  const headBob = Math.sin(frame / 21 + 2) * 3.2;
  const headTurn = Math.sin(frame / 43 + 1.2) * 3 + lookAt(lf, beat.hit - beat.start, beat.partner) * 9;
  const shake = expression === "panic" ? Math.sin(frame * 1.7) * 3.2 : 0;
  const blink = blinkScale(frame);

  /* body performance: hop into the hit, squash on the landing, lean in */
  const body = bodyPerformance(
    { lf, hit: beat.hit - beat.start, energy, duration: beat.duration },
    { hop: 28, lean: 3.8 }
  );
  const shift = weightShift(frame, 7);

  const tilt =
    (expression === "panic"
      ? Math.sin(frame / 8) * 6
      : expression === "happy"
        ? Math.sin(frame / 14) * 4
        : expression === "surprised"
          ? Math.sin(frame / 10) * 5
          : Math.sin(frame / 30) * 2) + body.lean;

  /* --------------------------------------------------------- walk cycle */
  const ease = (v: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3);
  const inT = ease(enter);
  const outT = ease(exit);
  const side = x < 0.5 ? -1 : 1;
  const travel = Math.max(1 - inT, outT);
  const slide = side * travel * 230;
  const stepBob = Math.abs(Math.sin(travel * Math.PI * 4)) * 13 * travel;

  /* ------------------------------------------------- lip / jaw movement */
  const talk = speaking
    ? Math.max(0, Math.sin(frame * 0.58) * 0.5 + Math.sin(frame * 0.26) * 0.5)
    : 0;
  const jawDrop = talk * 3;
  const mouthRy = (expression === "panic" || expression === "surprised" ? 10 : 4) + talk * 6;
  const mouthRx = 12 + talk * 3;

  const poseM = POSE_M[gesture] ?? POSE_M.idle;
  const playedM = armPerformance(gesture, poseM.rest, poseM.target, {
    lf,
    hit: beat.hit - beat.start,
    energy,
    duration: beat.duration,
  });
  const armAngle = gesture === "idle" ? 4 + Math.sin(frame / 24) * 3 : playedM.angle;

  /* secondary physics */
  const hairSway = Math.sin(frame / 19) * 5;
  const hemSway = Math.sin(frame / 18 + 0.6) * 4.6;
  const sweatT = (frame % 62) / 62;
  const sweatT2 = ((frame + 31) % 62) / 62;
  const sparkle = 0.55 + Math.sin(frame / 7) * 0.45;

  const width = size;
  const height = size * 1.48;

  return (
    <div
      style={{
        position: "absolute",
        left: `calc(${x * 100}% - ${width / 2 + shake}px)`,
        top: `calc(${y * 100}% - ${height / 2}px)`,
        width,
        height,
        transform: `translateX(${slide + shift}px) translateY(${breath - stepBob + body.hop}px) rotate(${tilt}deg) scaleX(${(flip ? -1 : 1) * (1 + body.squash * 0.7)}) scaleY(${1 - body.squash})`,
        transformOrigin: "50% 88%",
        opacity: Math.min(1, inT * 1.5) * (1 - outT),
        filter: "drop-shadow(0 20px 34px rgba(0,0,0,0.32))",
        zIndex: 45,
        pointerEvents: "none",
      }}
    >
      <svg viewBox="0 0 420 620" width="100%" height="100%">
        <defs>
          <linearGradient id="mrCardigan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CARDIGAN_LIGHT} />
            <stop offset="100%" stopColor={CARDIGAN_DARK} />
          </linearGradient>
          <linearGradient id="mrSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SKIN} />
            <stop offset="100%" stopColor={SKIN_SHADE} />
          </linearGradient>
          <linearGradient id="mrHair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3a302a" />
            <stop offset="55%" stopColor={HAIR} />
            <stop offset="100%" stopColor={HAIR_LIGHT} />
          </linearGradient>
          <radialGradient id="mrIris" cx="45%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#8a5a3b" />
            <stop offset="100%" stopColor="#3a2b22" />
          </radialGradient>
          <filter id="mrShadow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
        </defs>

        {/* contact shadow so the character never looks like it floats */}
        <ellipse cx="210" cy="600" rx="112" ry="17" fill="rgba(0,0,0,0.3)" filter="url(#mrShadow)" />

        {/* ── back hair (shoulder-length, sways) ── */}
        <g transform={`translate(${hairSway} 0) rotate(${headTurn * 0.4} 210 200)`}>
          <path
            d="M116 204 Q100 94 210 74 Q320 94 304 204 Q316 258 306 322 Q288 268 282 214 Q260 150 210 150 Q160 150 138 214 Q132 268 114 322 Q104 258 116 204 Z"
            fill="url(#mrHair)"
            stroke="#181310"
            strokeWidth="3"
          />
        </g>

        {/* ── legs + shoes ── */}
        <g>
          <rect x="172" y="500" width="30" height="84" rx="13" fill="#5b4b72" />
          <rect x="218" y="500" width="30" height="84" rx="13" fill="#5b4b72" />
          <ellipse cx="184" cy="592" rx="25" ry="12" fill="#3a2f4a" />
          <ellipse cx="236" cy="592" rx="25" ry="12" fill="#3a2f4a" />
        </g>

        {/* ── torso: open cardigan over white top ── */}
        <g transform={`rotate(${tilt * 0.3} 210 400)`}>
          {/* white top */}
          <path d="M176 316 L244 316 L252 470 L168 470 Z" fill="#ffffff" opacity="0.96" />
          {/* cardigan shell */}
          <path
            d="M148 316 Q134 320 126 352 L110 540 Q108 556 128 556 L292 556 Q312 556 310 540 L290 354 Q284 322 272 318 Q240 308 210 308 Q180 308 148 316 Z"
            fill="url(#mrCardigan)"
            stroke={CARDIGAN_LINE}
            strokeWidth="4"
          />
          {/* open front panels */}
          <path d="M174 318 L158 470 L188 470 L196 318 Z" fill={CARDIGAN_DARK} stroke={CARDIGAN_LINE} strokeWidth="3" />
          <path d="M246 318 L262 470 L232 470 L224 318 Z" fill={CARDIGAN_DARK} stroke={CARDIGAN_LINE} strokeWidth="3" />
          {/* cardigan ribs */}
          <path d="M124 500 L124 548" stroke={CARDIGAN_LINE} strokeWidth="2" opacity="0.5" />
          <path d="M296 500 L296 548" stroke={CARDIGAN_LINE} strokeWidth="2" opacity="0.5" />
          {/* swaying hem */}
          <path
            d={`M116 528 Q210 ${544 + hemSway * 0.4} 304 528 L304 556 L116 556 Z`}
            fill={CARDIGAN_DARK}
            opacity="0.92"
          />
        </g>

        {/* ── neck ── */}
        <rect x="190" y="286" width="40" height="46" rx="15" fill={SKIN_SHADE} />

        {/* ── head group ── */}
        <g
          transform={`translate(0 ${headBob - jawDrop * 0.3}) rotate(${headTurn} 210 200)`}
        >
          {/* ears */}
          <ellipse cx="126" cy="204" rx="11" ry="16" fill="url(#mrSkin)" stroke="#c99a78" strokeWidth="2.5" />
          <ellipse cx="294" cy="204" rx="11" ry="16" fill="url(#mrSkin)" stroke="#c99a78" strokeWidth="2.5" />
          {/* face */}
          <ellipse cx="210" cy="196" rx="86" ry="97" fill="url(#mrSkin)" stroke="#c99a78" strokeWidth="3" />

          {/* fringe */}
          <path
            d="M124 198 Q112 98 210 78 Q308 98 296 198 Q292 156 266 142 Q256 178 212 168 Q168 178 154 142 Q128 156 124 198 Z"
            fill="url(#mrHair)"
            stroke="#181310"
            strokeWidth="3"
          />
          {/* loose wavy strands hugging the cheeks */}
          <path
            d={`M134 208 q${-10 + hairSway * 0.5} 54 4 96 q-14 -44 -4 -96 z`}
            fill={HAIR}
            opacity="0.95"
          />
          <path
            d={`M286 208 q${10 - hairSway * 0.5} 54 -4 96 q14 -44 4 -96 z`}
            fill={HAIR}
            opacity="0.95"
          />
          <path d="M150 210 Q142 262 150 300" fill="none" stroke="#1e1815" strokeWidth="5" strokeLinecap="round" />
          <path d="M270 210 Q278 262 270 300" fill="none" stroke="#1e1815" strokeWidth="5" strokeLinecap="round" />

          {/* pastel yellow hairclip */}
          <g transform={`translate(272 118) rotate(${18 + Math.sin(frame / 30) * 2})`}>
            <rect x="-11" y="-5" width="28" height="10" rx="5" fill={CLIP} stroke="#e3b84e" strokeWidth="2" />
            <rect x="-11" y="5" width="28" height="10" rx="5" fill={CLIP} stroke="#e3b84e" strokeWidth="2" />
          </g>

          {/* eyebrows */}
          <path
            d={
              expression === "panic" || expression === "surprised"
                ? "M154 162 Q174 152 194 160"
                : "M154 166 Q174 158 194 164"
            }
            stroke={HAIR}
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={
              expression === "panic" || expression === "surprised"
                ? "M226 160 Q246 152 266 162"
                : "M226 164 Q246 158 266 166"
            }
            stroke={HAIR}
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
          />

          {/* eyes — big expressive anime irises */}
          <g transform={`translate(0 198) scale(1 ${blink}) translate(0 -198)`}>
            {expression === "calm" ? (
              <g stroke="#3a2b22" strokeWidth="4.5" strokeLinecap="round" fill="none">
                <path d="M164 198 Q176 206 188 198" />
                <path d="M232 198 Q244 206 256 198" />
              </g>
            ) : expression === "happy" ? (
              <g stroke="#3a2b22" strokeWidth="4.5" strokeLinecap="round" fill="none">
                <path d="M162 204 Q176 184 190 204" />
                <path d="M230 204 Q244 184 258 204" />
              </g>
            ) : (
              <g>
                <ellipse cx="176" cy="198" rx="16" ry={expression === "surprised" ? 19 : 16} fill="url(#mrIris)" />
                <ellipse cx="244" cy="198" rx="16" ry={expression === "surprised" ? 19 : 16} fill="url(#mrIris)" />
                <circle cx="171" cy="191" r="5.5" fill="#ffffff" />
                <circle cx="239" cy="191" r="5.5" fill="#ffffff" />
                <circle cx="181" cy="205" r="2.4" fill="#ffffff" opacity="0.8" />
                <circle cx="249" cy="205" r="2.4" fill="#ffffff" opacity="0.8" />
                <path d="M160 184 Q176 176 192 184" stroke="#181310" strokeWidth="4" fill="none" strokeLinecap="round" />
                <path d="M228 184 Q244 176 260 184" stroke="#181310" strokeWidth="4" fill="none" strokeLinecap="round" />
              </g>
            )}
          </g>

          {/* nose */}
          <path d="M208 222 Q212 228 206 230" stroke="#cf9270" strokeWidth="2.5" fill="none" strokeLinecap="round" />

          {/* mouth — alive with speech */}
          {expression === "panic" || expression === "surprised" ? (
            <ellipse cx="210" cy={244 + jawDrop} rx={mouthRx} ry={mouthRy} fill="#8a4b3a" />
          ) : expression === "happy" ? (
            <path
              d={`M188 ${238 + jawDrop * 0.4} Q210 ${258 + jawDrop} 232 ${238 + jawDrop * 0.4}${
                talk > 0.4 ? ` Q210 ${244 + jawDrop} 188 ${238 + jawDrop * 0.4}` : ""
              }`}
              fill={talk > 0.4 ? "#8a4b3a" : "none"}
              stroke="#8a4b3a"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          ) : (
            <path
              d={`M196 ${244 + jawDrop * 0.5} Q210 ${250 + jawDrop} 224 ${244 + jawDrop * 0.5}`}
              stroke="#8a4b3a"
              strokeWidth="4.5"
              fill={talk > 0.5 ? "#8a4b3a" : "none"}
              strokeLinecap="round"
            />
          )}

          {/* blush when happy */}
          {expression === "happy" && (
            <g fill="#ff9aa2" opacity={0.45 + Math.sin(frame / 10) * 0.1}>
              <ellipse cx="152" cy="224" rx="15" ry="8" />
              <ellipse cx="268" cy="224" rx="15" ry="8" />
            </g>
          )}

          {/* comic panic lines beside the head */}
          {expression === "panic" && (
            <g stroke="#ff8a8a" strokeWidth="4" strokeLinecap="round" opacity={0.8}>
              <path d="M96 146 l-18 -14" />
              <path d="M104 122 l-8 -22" />
              <path d="M324 146 l18 -14" />
              <path d="M316 122 l8 -22" />
            </g>
          )}

          {/* flying anime sweat-drops (secondary physics) */}
          {(expression === "panic" || expression === "surprised") && (
            <g>
              <g opacity={1 - sweatT} transform={`translate(${16 + sweatT * 18} ${-sweatT * 34})`}>
                <path d="M300 148 q-7 12 0 18 q7 -6 0 -18 z" fill="#8fd3f4" stroke="#5fb0d8" strokeWidth="2" />
              </g>
              <g opacity={1 - sweatT2} transform={`translate(${-20 - sweatT2 * 16} ${-sweatT2 * 28})`}>
                <path d="M108 172 q-6 10 0 15 q6 -5 0 -15 z" fill="#8fd3f4" stroke="#5fb0d8" strokeWidth="2" />
              </g>
            </g>
          )}

          {/* success sparkles */}
          {expression === "happy" && (
            <g opacity={sparkle}>
              <path d="M318 118 l4 9 9 1.5 -7 6 2 9 -8 -4.5 -8 4.5 2 -9 -7 -6 9 -1.5 z" fill={CLIP} />
              <path d="M96 156 l3 7 7 1.2 -5.5 4.7 1.5 7 -6 -3.5 -6 3.5 1.5 -7 -5.5 -4.7 7 -1.2 z" fill="#ffffff" />
            </g>
          )}
        </g>

        {/* ── right arm (rests at her side, subtle sway) ── */}
        <g transform={`rotate(${-4 + Math.sin(frame / 22 + 1) * 2.5} 296 340)`}>
          <path d="M296 340 Q314 402 308 462" fill="none" stroke={CARDIGAN_LINE} strokeWidth="32" strokeLinecap="round" />
          <path d="M296 340 Q314 402 308 462" fill="none" stroke={CARDIGAN_DARK} strokeWidth="26" strokeLinecap="round" />
          {/* sleeve cuff + hand */}
          <path d="M294 446 Q308 452 322 446" fill="none" stroke={CARDIGAN_LINE} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="308" cy="472" rx="16" ry="15" fill="url(#mrSkin)" stroke="#c99a78" strokeWidth="2.5" />
        </g>

        {/* ── left arm + gestures ── */}
        <g transform={`rotate(${armAngle} 130 342)`}>
          {/* sleeve start sits inside the cardigan shell: the rounded top always
              overlaps fabric, so the arm never reads as a separate limb */}
          <path d="M130 342 Q112 404 118 462" fill="none" stroke={CARDIGAN_LINE} strokeWidth="34" strokeLinecap="round" />
          <path d="M130 342 Q112 404 118 462" fill="none" stroke={CARDIGAN_DARK} strokeWidth="28" strokeLinecap="round" />
          <ellipse cx="118" cy="472" rx="16" ry="15" fill="url(#mrSkin)" stroke="#c99a78" strokeWidth="2.5" />
          {/* sleeve cuff */}
          <path d="M106 446 Q118 452 130 446" fill="none" stroke={CARDIGAN_LINE} strokeWidth="5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};
