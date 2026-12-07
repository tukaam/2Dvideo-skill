import React from "react";
import { useBeat, useSteppedFrame } from "../motion/motionContext";
import { armPerformance, bodyPerformance, lookAt, weightShift } from "../motion/performance";
import type { Gesture } from "../theme";

/**
 * ChaiActor — ARYAN, the calm strategist. LOCKED DESIGN:
 *   young Indian anime guy (22), messy jet-black hair with soft brown
 *   highlights, thin round silver glasses, oversized sage-green utility
 *   jacket over a black crew-neck tee, warm white ceramic chai cup.
 *
 * Every render is alive (no static poses):
 *   - breathing, weight shift, body sway and periodic lean-in
 *   - head bob + slow head turns, blinking, glasses glint
 *   - jaw / lip movement while speaking
 *   - 7 arm gestures + walk-in / walk-out with step bob
 *   - jacket hem + sleeve sway, cup steam, chibi bounce, sparkles
 */
export interface ChaiActorProps {
  expression?: "calm" | "smirk" | "glint" | "sip" | "chibi";
  gesture?: Gesture;
  size?: number;
  /** 0..1 horizontal centre position of the character */
  x?: number;
  /** 0..1 vertical centre position of the character */
  y?: number;
  withCup?: boolean;
  flip?: boolean;
  /** true while this character owns the current voice line (drives lip sync) */
  speaking?: boolean;
  /** 0..1 walk-in progress, 0..1 walk-out progress */
  enter?: number;
  exit?: number;
}

const JACKET_DARK = "#4f7d52";
const JACKET_LIGHT = "#8fbf8f";
const TEE = "#1b1b22";
const SKIN = "#f3c9a6";
const SKIN_SHADE = "#e0a97e";
const LINE = "#2f2a26";

/** Where the arm starts and where the gesture wants it to end up. */
const POSE_A: Record<Gesture, { rest: number; target: number }> = {
  idle:  { rest: 4,    target: 4 },
  sip:   { rest: 4,    target: 120 },
  point: { rest: 6,    target: -46 },
  wave:  { rest: 6,    target: -122 },
  shrug: { rest: 4,    target: -22 },
  hold:  { rest: 4,    target: -16 },
  think: { rest: 4,    target: 126 },
};

/** Smooth blink: 1 = eyes open, 0 = fully closed (~5 frames every ~3.2 s). */
function blinkScale(frame: number): number {
  const p = (frame + 37) % 96;
  if (p < 2 || p > 7) return 1;
  return Math.abs((p - 4.5) / 2.5);
}

export const ChaiActor: React.FC<ChaiActorProps> = ({
  expression = "calm",
  gesture = "idle",
  size = 520,
  x = 0.5,
  y = 0.55,
  withCup = true,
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
  const breath = Math.sin(frame / 18) * 4.6;
  const sway = Math.sin(frame / 34) * 5;
  const headBob = Math.sin(frame / 24 + 0.8) * 3.4;
  const headTurn = Math.sin(frame / 47) * 2.6 + lookAt(lf, beat.hit - beat.start, beat.partner) * 9;
  const blink = blinkScale(frame);

  /* body performance for this shot: hop on the hit, squash on landing, lean in */
  const body = bodyPerformance(
    { lf, hit: beat.hit - beat.start, energy, duration: beat.duration },
    { hop: 26, lean: 3.4 }
  );
  const shift = weightShift(frame);

  const isChibi = expression === "chibi";
  const bounce = isChibi ? Math.abs(Math.sin(frame / 8)) * -14 : 0;

  const tilt =
    (expression === "smirk" || expression === "glint"
      ? Math.sin(frame / 22) * 3
      : expression === "sip"
        ? Math.sin(frame / 30) * 3.4
        : sway * 0.55) + body.lean;

  /* --------------------------------------------------------- walk cycle */
  const ease = (v: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3);
  const inT = ease(enter);
  const outT = ease(exit);
  const side = x < 0.5 ? -1 : 1; // walk in from the nearer edge
  const travel = Math.max(1 - inT, outT);
  const slide = side * travel * 230;
  const stepBob = Math.abs(Math.sin(travel * Math.PI * 4)) * 13 * travel;

  /* -------------------------------------------------- glasses glint EFX */
  const glintPhase = (frame % 78) / 78;
  const glintOpacity =
    expression === "glint" || expression === "sip"
      ? Math.max(0, Math.sin(glintPhase * Math.PI)) * 0.95
      : glintPhase > 0.58 && glintPhase < 0.72
        ? 0.55
        : 0;

  /* ------------------------------------------------- lip / jaw movement */
  const talk = speaking
    ? Math.max(0, Math.sin(frame * 0.55) * 0.5 + Math.sin(frame * 0.23) * 0.5)
    : 0;
  const jawDrop = talk * 3.2;
  const mouthRy = (isChibi ? 7 : 3.5) + talk * 5.5;
  const mouthRx = 13 + talk * 2.5;

  const poseA = POSE_A[gesture] ?? POSE_A.idle;
  const played = armPerformance(gesture, poseA.rest, poseA.target, {
    lf,
    hit: beat.hit - beat.start,
    energy,
    duration: beat.duration,
  });
  const armAngle = gesture === "idle" ? 4 + Math.sin(frame / 26) * 3 : played.angle;
  /* Keep the cup upright for every gesture; a sip tips it only a little so the
     rim meets the lips without the cup becoming a mask over his face. */
  const cupRotate = -armAngle * (gesture === "sip" ? 0.92 : 0.96);
  const sipNudge = gesture === "sip" ? { x: 10, y: 44 } : { x: 0, y: 0 };
  const eyeStyle = expression === "sip" ? "closed" : isChibi ? "star" : "open";
  const width = size;
  const height = size * 1.48;

  /* secondary fabric physics */
  const hemSway = Math.sin(frame / 21) * 6 + sway * 1.4;
  const sleeveSway = Math.sin(frame / 15 + 1) * 3.2;

  return (
    <div
      style={{
        position: "absolute",
        left: `calc(${x * 100}% - ${width / 2}px)`,
        top: `calc(${y * 100}% - ${height / 2}px)`,
        width,
        height,
        transform: `translateX(${slide + shift}px) translateY(${breath + bounce - stepBob + body.hop}px) rotate(${tilt}deg) scaleX(${(flip ? -1 : 1) * (1 + body.squash * 0.7)}) scaleY(${1 - body.squash})`,
        transformOrigin: "50% 88%",
        opacity: Math.min(1, inT * 1.5) * (1 - outT),
        filter: "drop-shadow(0 20px 34px rgba(0,0,0,0.35))",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <svg viewBox="0 0 420 620" width="100%" height="100%">
        <defs>
          <linearGradient id="arJacket" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={JACKET_LIGHT} />
            <stop offset="100%" stopColor={JACKET_DARK} />
          </linearGradient>
          <linearGradient id="arSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SKIN} />
            <stop offset="100%" stopColor={SKIN_SHADE} />
          </linearGradient>
          <linearGradient id="arHair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#23232c" />
            <stop offset="55%" stopColor="#141419" />
            <stop offset="100%" stopColor="#2e2a24" />
          </linearGradient>
          <linearGradient id="arCup" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffdf7" />
            <stop offset="100%" stopColor="#e8ddc7" />
          </linearGradient>
          <filter id="arShadow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
        </defs>

        {/* contact shadow so the character never looks like it floats */}
        <ellipse cx="210" cy="600" rx="116" ry="17" fill="rgba(0,0,0,0.3)" filter="url(#arShadow)" />

        {/* ── back hair (behind head, sways) ── */}
        <g transform={`rotate(${headTurn * 0.4} 210 200)`}>
          <path
            d="M118 208 Q104 96 210 78 Q316 96 302 208 Q300 246 292 268 Q284 220 268 196 L152 196 Q136 220 128 268 Q120 246 118 208 Z"
            fill="url(#arHair)"
          />
        </g>

        {/* ── legs + shoes ── */}
        <g>
          <rect x="168" y="500" width="34" height="86" rx="14" fill="#2b2b33" />
          <rect x="218" y="500" width="34" height="86" rx="14" fill="#2b2b33" />
          <ellipse cx="180" cy="594" rx="26" ry="12" fill="#15151b" />
          <ellipse cx="240" cy="594" rx="26" ry="12" fill="#15151b" />
        </g>

        {/* ── torso: oversized utility jacket ── */}
        <g transform={`rotate(${tilt * 0.35} 210 400)`}>
          {/* black tee under the open jacket */}
          <path d="M178 318 L242 318 L250 452 L170 452 Z" fill={TEE} />
          {/* jacket shell */}
          <path
            d="M150 316 Q138 320 132 352 L112 540 Q110 556 130 556 L290 556 Q310 556 308 540 L296 352 Q288 318 272 314 Q240 306 210 306 Q180 306 150 316 Z"
            fill="url(#arJacket)"
            stroke="#33512f"
            strokeWidth="4"
          />
          {/* lapels */}
          <path d="M178 318 L162 402 L186 392 Z" fill={JACKET_DARK} stroke="#33512f" strokeWidth="3" />
          <path d="M242 318 L258 402 L234 392 Z" fill={JACKET_DARK} stroke="#33512f" strokeWidth="3" />
          {/* chest pocket + button */}
          <rect x="256" y="416" width="30" height="24" rx="5" fill="none" stroke="#33512f" strokeWidth="3" />
          <circle cx="176" cy="452" r="4.5" fill="#33512f" />
          {/* swaying hem (secondary motion) */}
          <path
            d={`M118 528 Q210 ${544 + hemSway * 0.4} 302 528 L302 556 L118 556 Z`}
            fill={JACKET_DARK}
            opacity="0.9"
          />
        </g>

        {/* ── left arm (rests at the side, sways) ── */}
        <g transform={`rotate(${-4 + Math.sin(frame / 20) * 2.5} 150 340)`}>
          <path d="M150 340 Q132 402 138 462" fill="none" stroke="#33512f" strokeWidth="32" strokeLinecap="round" />
          <path d="M150 340 Q132 402 138 462" fill="none" stroke={JACKET_DARK} strokeWidth="26" strokeLinecap="round" />
          <ellipse cx="138" cy="472" rx="15" ry="14" fill="url(#arSkin)" stroke="#c98f63" strokeWidth="2.5" />
        </g>

        {/* ── neck ── */}
        <rect x="190" y="286" width="40" height="46" rx="15" fill={SKIN_SHADE} />

        {/* ── head group (bobs, turns, chibi-enlarges) ── */}
        <g
          transform={`translate(0 ${headBob - jawDrop * 0.35}) rotate(${headTurn} 210 200) translate(210 240) scale(${isChibi ? 1.12 : 1}) translate(-210 -240)`}
        >
          {/* ears */}
          <ellipse cx="124" cy="204" rx="12" ry="17" fill="url(#arSkin)" stroke="#c98f63" strokeWidth="2.5" />
          <ellipse cx="296" cy="204" rx="12" ry="17" fill="url(#arSkin)" stroke="#c98f63" strokeWidth="2.5" />
          {/* face */}
          <ellipse cx="210" cy="196" rx="88" ry="98" fill="url(#arSkin)" stroke="#c98f63" strokeWidth="3" />
          {/* fringe + messy spikes */}
          <path
            d="M120 190 Q112 88 210 74 Q308 88 300 190 Q296 150 268 138 Q258 176 212 166 Q172 176 154 140 Q128 150 120 190 Z"
            fill="url(#arHair)"
            stroke="#101014"
            strokeWidth="3"
          />
          <path d="M262 92 Q292 106 298 136" fill="none" stroke="#141419" strokeWidth="10" strokeLinecap="round" />
          <path d="M136 96 Q118 116 116 142" fill="none" stroke="#141419" strokeWidth="9" strokeLinecap="round" />
          {/* brown highlights */}
          <path d="M156 108 Q206 86 254 110" fill="none" stroke="#6b5236" strokeWidth="6" opacity="0.75" strokeLinecap="round" />
          <path d="M140 150 Q168 126 196 132" fill="none" stroke="#6b5236" strokeWidth="4" opacity="0.6" strokeLinecap="round" />
          <path d="M246 142 Q272 128 286 148" fill="none" stroke="#6b5236" strokeWidth="4" opacity="0.55" strokeLinecap="round" />

          {/* eyebrows */}
          <path d="M156 166 Q176 158 196 165" stroke="#1b1b22" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M224 165 Q244 158 264 166" stroke="#1b1b22" strokeWidth="5" fill="none" strokeLinecap="round" />

          {/* thin round silver glasses */}
          <circle cx="176" cy="196" r="31" fill="rgba(255,255,255,0.12)" stroke="#cfd6dd" strokeWidth="5" />
          <circle cx="244" cy="196" r="31" fill="rgba(255,255,255,0.12)" stroke="#cfd6dd" strokeWidth="5" />
          <line x1="207" y1="196" x2="213" y2="196" stroke="#cfd6dd" strokeWidth="5" />
          <line x1="145" y1="192" x2="126" y2="198" stroke="#cfd6dd" strokeWidth="4" />
          <line x1="275" y1="192" x2="294" y2="198" stroke="#cfd6dd" strokeWidth="4" />

          {glintOpacity > 0.05 && (
            <g opacity={glintOpacity}>
              <path d="M158 182 L192 182" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
              <path d="M226 182 L260 182" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
              <circle cx="222" cy="208" r="4" fill="#ffffff" />
            </g>
          )}

          {/* eyes (blink-aware) */}
          <g transform={`translate(0 198) scale(1 ${blink}) translate(0 -198)`}>
            {eyeStyle === "open" && (
              <g>
                <ellipse cx="176" cy="198" rx="7" ry="10" fill="#2b2b33" />
                <ellipse cx="244" cy="198" rx="7" ry="10" fill="#2b2b33" />
                <circle cx="178" cy="194" r="2.2" fill="#ffffff" />
                <circle cx="246" cy="194" r="2.2" fill="#ffffff" />
              </g>
            )}
            {eyeStyle === "closed" && (
              <g stroke="#2b2b33" strokeWidth="4.5" strokeLinecap="round" fill="none">
                <path d="M166 198 Q176 205 186 198" />
                <path d="M234 198 Q244 205 254 198" />
              </g>
            )}
            {eyeStyle === "star" && (
              <g fill="#2b2b33">
                <path d="M176 186 l4.5 9 9.5 1.5 -7 6.5 2 9.5 -9 -5 -9 5 2 -9.5 -7 -6.5 9.5 -1.5 z" />
                <path d="M244 186 l4.5 9 9.5 1.5 -7 6.5 2 9.5 -9 -5 -9 5 2 -9.5 -7 -6.5 9.5 -1.5 z" />
              </g>
            )}
          </g>

          {/* mouth — moves with speech + expression */}
          {isChibi ? (
            <ellipse cx="210" cy="252" rx={mouthRx} ry={mouthRy + 4} fill="#8a4b3a" />
          ) : expression === "smirk" || expression === "calm" ? (
            <g>
              <path
                d={`M192 ${246 + jawDrop * 0.5} Q${200 + talk * 2} ${256 + jawDrop} ${228 - talk * 2} ${244 + jawDrop * 0.5}`}
                stroke="#8a4b3a"
                strokeWidth="4.5"
                fill={talk > 0.45 ? "#8a4b3a" : "none"}
                strokeLinecap="round"
              />
            </g>
          ) : expression === "sip" ? (
            <path d="M196 248 Q210 240 224 248" stroke="#8a4b3a" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          ) : (
            <ellipse cx="210" cy="250" rx={mouthRx} ry={mouthRy} fill="#8a4b3a" />
          )}

          {/* chibi sparkle accents */}
          {isChibi && (
            <g opacity={0.7 + Math.sin(frame / 6) * 0.3}>
              <path d="M112 116 l3.5 7.5 8 1.5 -6 5.5 1.5 8 -7 -4 -7 4 1.5 -8 -6 -5.5 8 -1.5 z" fill="#ffd27a" />
              <path d="M318 140 l2.6 5.6 6 1.2 -4.5 4.1 1.1 6 -5.2 -3 -5.2 3 1.1 -6 -4.5 -4.1 6 -1.2 z" fill="#ffd27a" />
            </g>
          )}
        </g>

        {/* ── right arm + gestures + chai cup ── */}
        <g transform={`rotate(${armAngle} 288 340)`}>
          {/* the sleeve starts at a point inside the jacket shell, so the rounded
              top always overlaps fabric and no seam opens when the arm swings */}
          <path d="M288 340 Q310 400 302 462" fill="none" stroke="#33512f" strokeWidth="34" strokeLinecap="round" />
          <path d="M288 340 Q310 400 302 462" fill="none" stroke={JACKET_DARK} strokeWidth="28" strokeLinecap="round" />
          <path d="M296 396 Q310 402 306 420" fill="none" stroke="#33512f" strokeWidth="6" strokeLinecap="round" opacity={0.5 + Math.sin(frame / 15) * 0.15} />
          <ellipse cx="304" cy="470" rx="16" ry="15" fill="url(#arSkin)" stroke="#c98f63" strokeWidth="2.5" />

          {withCup && (
            <g transform={`rotate(${cupRotate} 304 474) translate(${Math.sin(frame / 25) * 1.6 + sipNudge.x} ${Math.sin(frame / 19) * 1.4 + sipNudge.y})`}>
              {/* steam */}
              <path
                d="M304 428 q11 -20 0 -40 q-11 -20 0 -40"
                stroke="#ffffff"
                strokeWidth="3.4"
                fill="none"
                opacity={0.4 + Math.sin(frame / 9) * 0.14}
                strokeLinecap="round"
              />
              {/* cup body */}
              <path d="M272 436 L336 436 L327 508 Q326 521 314 521 L294 521 Q282 521 281 508 Z" fill="url(#arCup)" stroke="#b9a98a" strokeWidth="3" />
              {/* handle */}
              <path d="M336 452 q26 3 26 28 q0 25 -26 25" fill="none" stroke="#b9a98a" strokeWidth="8" strokeLinecap="round" />
              {/* chai surface + glaze */}
              <ellipse cx="304" cy="438" rx="32" ry="8" fill="#c98a4b" />
              <path d="M282 452 L289 500" stroke="#ffffff" strokeWidth="4" opacity="0.5" strokeLinecap="round" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
