import React from "react";
import { useBeat, useSteppedFrame } from "../motion/motionContext";
import { armPerformance, bodyPerformance, lookAt, weightShift } from "../motion/performance";
import type { Gesture } from "../theme";
import { CAST } from "../castConfig";
import { darken, lighten } from "../cast";

/**
 * Meera — the chaotic overthinker, co-host rig.
 *
 * The look is NOT frozen: every colour, hair style, glasses, outfit, accessory
 * and prop comes from `CAST.meera` (src/castConfig.ts, generated per video from
 * --cast-meera / --cast / --cast-file). The default is the house look —
 * shoulder-length wavy dark hair with a pastel-yellow hairclip, expressive
 * brown eyes, cream-and-lavender cardigan over a white top.
 *
 * Motion: breathing, weight shift, head tilt + turn, blinking, jaw/lip
 * movement, 7 hand gestures, walk-in/out with step bob, hair + outfit sway,
 * flying sweat-drops (panic), blush and sparkles (happy).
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

/** Where the arm starts and where the gesture wants it to end up. */
const POSE_M: Record<Gesture, { rest: number; target: number }> = {
  idle: { rest: 4, target: 4 },
  sip: { rest: 4, target: 18 },
  point: { rest: 4, target: 34 },
  wave: { rest: 4, target: 146 },
  shrug: { rest: 4, target: 22 },
  hold: { rest: 4, target: 18 },
  think: { rest: 4, target: -130 },
};

/** Back-hair silhouette per hair style. */
const HAIR_BACK: Record<string, string> = {
  wavy:
    "M116 204 Q100 94 210 74 Q320 94 304 204 Q316 258 306 322 Q288 268 282 214 Q260 150 210 150 Q160 150 138 214 Q132 268 114 322 Q104 258 116 204 Z",
  long: "M114 202 Q100 92 210 74 Q320 92 306 202 Q318 286 314 404 Q292 326 282 216 Q260 150 210 150 Q160 150 138 216 Q128 326 106 404 Q102 286 114 202 Z",
  bob: "M114 204 Q100 92 210 74 Q320 92 306 204 Q314 242 300 274 Q288 242 278 208 Q256 150 210 150 Q164 150 142 208 Q132 242 120 274 Q106 242 114 204 Z",
  bun: "M120 200 Q108 92 210 74 Q312 92 300 200 Q296 224 278 208 L142 208 Q124 224 120 200 Z",
  ponytail:
    "M116 204 Q102 94 210 74 Q318 94 304 204 Q310 250 300 300 Q284 254 278 212 Q258 150 210 150 Q162 150 142 212 Q136 254 120 300 Q110 250 116 204 Z",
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

  /* ── resolved look for this video ── */
  const look = CAST.meera;
  const hairStyle = HAIR_BACK[look.hairStyle] ? look.hairStyle : "wavy";
  const skinLine = darken(look.skin, 0.2);
  const line = look.outfitLine;
  const outfit = look.outfit;
  const shortSleeve = outfit === "tee";
  const longTunic = outfit === "kurti";
  const acc = look.accessory;
  const accColor = look.accessoryColor;
  const accEdge = darken(accColor, 0.28);
  const brow = look.hairDark;

  /* ---------------------------------------------------------- idle life */
  const breath = Math.sin(frame / 16 + 1) * 6.6;
  const sway = Math.sin(frame / 30) * 6.4;
  const headBob = Math.sin(frame / 21 + 2) * 4.4;
  const headTurn = Math.sin(frame / 43 + 1.2) * 3.4 + lookAt(lf, beat.hit - beat.start, beat.partner) * 12;
  const shake = expression === "panic" ? Math.sin(frame * 1.7) * 4.4 : 0;
  const blink = blinkScale(frame);

  /* body performance: hop into the hit, squash on the landing, lean in */
  const body = bodyPerformance(
    { lf, hit: beat.hit - beat.start, energy, duration: beat.duration },
    { hop: 36, lean: 5.4 }
  );
  const shift = weightShift(frame, 11);

  const tilt =
    (expression === "panic"
      ? Math.sin(frame / 8) * 7
      : expression === "happy"
        ? Math.sin(frame / 14) * 5
        : expression === "surprised"
          ? Math.sin(frame / 10) * 6
          : Math.sin(frame / 30) * 3) + body.lean;

  /* --------------------------------------------------------- walk cycle */
  const ease = (v: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3);
  const inT = ease(enter);
  const outT = ease(exit);
  const side = x < 0.5 ? -1 : 1;
  const travel = Math.max(1 - inT, outT);
  const slide = side * travel * 260;
  const stepBob = Math.abs(Math.sin(travel * Math.PI * 4)) * 18 * travel;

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
  const armAngle = gesture === "idle" ? 4 + Math.sin(frame / 24) * 4.5 : playedM.angle;

  /* secondary physics */
  const hairSway = Math.sin(frame / 19) * 7.5;
  const hemSway = Math.sin(frame / 18 + 0.6) * 6.4;
  const sweatT = (frame % 62) / 62;
  const sweatT2 = ((frame + 31) % 62) / 62;
  const sparkle = 0.55 + Math.sin(frame / 7) * 0.45;

  const width = size;
  const height = size * 1.48;

  const shellPath = longTunic
    ? "M150 316 Q138 320 132 352 L100 578 Q98 594 122 594 L298 594 Q322 594 320 578 L288 352 Q282 318 268 314 Q240 306 210 306 Q180 306 150 316 Z"
    : outfit === "tee" || outfit === "shirt"
      ? "M160 318 Q152 322 148 350 L136 540 Q134 556 150 556 L270 556 Q286 556 284 540 L272 350 Q268 324 260 318 Q236 308 210 308 Q184 308 160 318 Z"
      : "M148 316 Q134 320 126 352 L110 540 Q108 556 128 556 L292 556 Q312 556 310 540 L290 354 Q284 322 272 318 Q240 308 210 308 Q180 308 148 316 Z";

  const sleeve = (d: string, outer: number, inner: number, key: string) =>
    shortSleeve ? (
      <g key={key}>
        <path d={d} fill="none" stroke={skinLine} strokeWidth={inner + 5} strokeLinecap="round" />
        <path d={d} fill="none" stroke="url(#mrSkin)" strokeWidth={inner} strokeLinecap="round" />
        <path d={d} fill="none" stroke={line} strokeWidth={outer + 2} strokeLinecap="round" strokeDasharray="34 400" />
        <path d={d} fill="none" stroke={look.outfitDark} strokeWidth={outer - 4} strokeLinecap="round" strokeDasharray="32 400" />
      </g>
    ) : (
      <g key={key}>
        <path d={d} fill="none" stroke={line} strokeWidth={outer} strokeLinecap="round" />
        <path d={d} fill="none" stroke={look.outfitDark} strokeWidth={inner} strokeLinecap="round" />
      </g>
    );

  const headAccessory =
    acc === "hairclip" ? (
      <g transform={`translate(272 118) rotate(${18 + Math.sin(frame / 30) * 2.5})`}>
        <rect x="-13" y="-5" width="29" height="10" rx="5" fill={accColor} stroke={accEdge} strokeWidth="2" />
        <rect x="-13" y="5" width="29" height="10" rx="5" fill={accColor} stroke={accEdge} strokeWidth="2" />
      </g>
    ) : acc === "bow" ? (
      <g transform={`translate(274 112) rotate(${Math.sin(frame / 28) * 4})`}>
        <path d="M0 0 L-26 -15 L-26 15 Z" fill={accColor} stroke={accEdge} strokeWidth="2.5" />
        <path d="M0 0 L26 -15 L26 15 Z" fill={accColor} stroke={accEdge} strokeWidth="2.5" />
        <circle cx="0" cy="0" r="7" fill={darken(accColor, 0.12)} stroke={accEdge} strokeWidth="2.5" />
      </g>
    ) : acc === "headband" ? (
      <g>
        <path d="M126 152 Q210 86 294 152" fill="none" stroke={accEdge} strokeWidth="16" strokeLinecap="round" />
        <path d="M126 152 Q210 86 294 152" fill="none" stroke={accColor} strokeWidth="11" strokeLinecap="round" />
      </g>
    ) : acc === "cap" ? (
      <g transform={`rotate(${Math.sin(frame / 40) * 1.5} 210 120)`}>
        <path d="M124 142 Q136 66 210 64 Q286 66 296 142 Z" fill={accColor} stroke={accEdge} strokeWidth="3.5" />
        <path d="M108 142 Q210 160 312 142 Q304 166 252 168 L168 168 Q118 164 108 142 Z" fill={darken(accColor, 0.14)} stroke={accEdge} strokeWidth="3.5" />
        <circle cx="210" cy="64" r="7" fill={darken(accColor, 0.2)} />
      </g>
    ) : acc === "headphones" ? (
      <g>
        <path d="M120 164 Q124 62 210 58 Q296 62 300 164" fill="none" stroke={accEdge} strokeWidth="17" strokeLinecap="round" />
        <path d="M120 164 Q124 62 210 58 Q296 62 300 164" fill="none" stroke={accColor} strokeWidth="11" strokeLinecap="round" />
        <rect x="102" y="164" width="36" height="62" rx="15" fill={accColor} stroke={accEdge} strokeWidth="3" />
        <rect x="282" y="164" width="36" height="62" rx="15" fill={accColor} stroke={accEdge} strokeWidth="3" />
      </g>
    ) : null;

  const propColor = look.propColor;
  const propEdge = darken(propColor, 0.34);
  const propBob = `translate(${Math.sin(frame / 23) * 2} ${Math.sin(frame / 17) * 2})`;
  const prop =
    look.prop === "chai" ? (
      <g>
        <path d="M308 432 q10 -18 0 -36 q-10 -18 0 -36" stroke="#ffffff" strokeWidth="3.2" fill="none" opacity={0.36 + Math.sin(frame / 9) * 0.14} strokeLinecap="round" />
        <path d="M278 440 L338 440 L328 510 Q327 522 315 522 L301 522 Q289 522 288 510 Z" fill="url(#mrProp)" stroke={propEdge} strokeWidth="3" />
        <path d="M338 454 q24 3 24 26 q0 24 -24 24" fill="none" stroke={propEdge} strokeWidth="7.5" strokeLinecap="round" />
        <ellipse cx="308" cy="442" rx="31" ry="7.5" fill="#c98a4b" />
      </g>
    ) : look.prop === "coffee" ? (
      <g>
        <path d="M308 408 q10 -16 0 -32 q10 -16 0 -30" stroke="#ffffff" strokeWidth="3.2" fill="none" opacity={0.34 + Math.sin(frame / 8) * 0.14} strokeLinecap="round" />
        <path d="M282 434 L334 434 L328 516 Q327 524 316 524 L300 524 Q289 524 288 516 Z" fill="url(#mrProp)" stroke={propEdge} strokeWidth="3" />
        <rect x="277" y="420" width="62" height="15" rx="7" fill="#3b2a22" stroke="#241812" strokeWidth="2.5" />
        <path d="M334 448 q22 3 22 25 q0 22 -22 22" fill="none" stroke={propEdge} strokeWidth="7" strokeLinecap="round" />
      </g>
    ) : look.prop === "phone" ? (
      <g transform="rotate(7 308 466)">
        <rect x="284" y="420" width="48" height="90" rx="10" fill="#1c2330" stroke="#0d1118" strokeWidth="3" />
        <rect x="290" y="428" width="36" height="70" rx="4" fill={lighten(propColor, 0.08)} />
        <circle cx="308" cy="504" r="3.5" fill="#3b4252" />
      </g>
    ) : look.prop === "book" ? (
      <g transform="rotate(6 308 462)">
        <rect x="274" y="418" width="66" height="88" rx="6" fill={propColor} stroke={propEdge} strokeWidth="3" />
        <rect x="274" y="418" width="12" height="88" rx="3" fill={darken(propColor, 0.24)} />
        <path d="M296 442 H330 M296 458 H324" stroke={darken(propColor, 0.45)} strokeWidth="3" strokeLinecap="round" />
      </g>
    ) : null;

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
            <stop offset="0%" stopColor={look.outfitLight} />
            <stop offset="100%" stopColor={look.outfitDark} />
          </linearGradient>
          <linearGradient id="mrSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={look.skin} />
            <stop offset="100%" stopColor={look.skinShade} />
          </linearGradient>
          <linearGradient id="mrHair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={lighten(look.hair, 0.06)} />
            <stop offset="55%" stopColor={look.hairDark} />
            <stop offset="100%" stopColor={look.hair} />
          </linearGradient>
          <radialGradient id="mrIris" cx="45%" cy="35%" r="70%">
            <stop offset="0%" stopColor={look.eye} />
            <stop offset="100%" stopColor={darken(look.eye, 0.35)} />
          </radialGradient>
          <linearGradient id="mrProp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={propColor} />
            <stop offset="100%" stopColor={darken(propColor, 0.14)} />
          </linearGradient>
          <filter id="mrShadow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
        </defs>

        {/* contact shadow so the character never looks like it floats */}
        <ellipse cx="210" cy="600" rx="112" ry="17" fill="rgba(0,0,0,0.3)" filter="url(#mrShadow)" />

        {/* ── back hair (sways) ── */}
        <g transform={`translate(${hairSway} ${headBob * 0.4}) rotate(${headTurn * 0.4} 210 200)`}>
          <path d={HAIR_BACK[hairStyle]} fill="url(#mrHair)" stroke={look.hairDark} strokeWidth="3" />
          {hairStyle === "bun" && (
            <g>
              <circle cx="210" cy="58" r="37" fill="url(#mrHair)" stroke={look.hairDark} strokeWidth="3.5" />
              <path d="M184 56 Q210 34 238 56" fill="none" stroke={look.hairLight} strokeWidth="5.5" strokeLinecap="round" opacity="0.8" />
              {acc !== "none" && acc !== "hairclip" && acc !== "bow" && (
                <rect x="178" y="74" width="64" height="12" rx="6" fill={accColor} stroke={accEdge} strokeWidth="2" />
              )}
            </g>
          )}
          {hairStyle === "ponytail" && (
            <g transform={`rotate(${hairSway * 1.1} 292 170)`}>
              <path
                d="M286 150 Q356 176 352 286 Q348 376 326 432 Q334 340 304 270 Q292 224 270 186 Z"
                fill="url(#mrHair)"
                stroke={look.hairDark}
                strokeWidth="3"
              />
              <path d="M318 214 Q338 286 332 356" fill="none" stroke={look.hairLight} strokeWidth="5" strokeLinecap="round" opacity="0.55" />
            </g>
          )}
        </g>

        {/* ── legs + shoes ── */}
        <g>
          <rect x="172" y="500" width="30" height="84" rx="13" fill={look.pants} />
          <rect x="218" y="500" width="30" height="84" rx="13" fill={look.pants} />
          <ellipse cx="184" cy="592" rx="25" ry="12" fill={look.shoes} />
          <ellipse cx="236" cy="592" rx="25" ry="12" fill={look.shoes} />
        </g>

        {/* ── torso: outfit from the cast config ── */}
        <g transform={`rotate(${tilt * 0.3} 210 400)`}>
          {/* inner top under the open cardigan */}
          <path d="M176 316 L244 316 L252 470 L168 470 Z" fill={look.inner} opacity="0.96" />
          {outfit === "hoodie" && (
            <path d="M154 334 Q210 280 266 334 Q240 352 210 352 Q180 352 154 334 Z" fill={look.outfitDark} stroke={line} strokeWidth="4" />
          )}
          {/* shell */}
          <path d={shellPath} fill="url(#mrCardigan)" stroke={line} strokeWidth="4" />

          {outfit === "cardigan" && (
            <>
              {/* open front panels */}
              <path d="M174 318 L158 470 L188 470 L196 318 Z" fill={look.outfitDark} stroke={line} strokeWidth="3" />
              <path d="M246 318 L262 470 L232 470 L224 318 Z" fill={look.outfitDark} stroke={line} strokeWidth="3" />
              {/* cardigan ribs */}
              <path d="M124 500 L124 548" stroke={line} strokeWidth="2" opacity="0.5" />
              <path d="M296 500 L296 548" stroke={line} strokeWidth="2" opacity="0.5" />
            </>
          )}
          {outfit === "sweater" && (
            <>
              <path d="M178 316 Q210 342 242 316" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
              <path d="M140 470 H280 M134 520 H286" stroke={line} strokeWidth="2.5" opacity="0.35" />
            </>
          )}
          {outfit === "hoodie" && (
            <>
              <path d="M164 470 Q210 456 256 470 L250 530 Q210 540 170 530 Z" fill={look.outfitDark} stroke={line} strokeWidth="3.5" opacity="0.9" />
              <path d={`M190 318 Q186 ${348 + Math.sin(frame / 14 + 2) * 4} 192 ${382 + Math.sin(frame / 14 + 2) * 5}`} fill="none" stroke={lighten(look.outfitLight, 0.3)} strokeWidth="4" strokeLinecap="round" />
              <path d={`M230 318 Q234 ${348 + Math.sin(frame / 14 + 3) * 4} 228 ${382 + Math.sin(frame / 14 + 3) * 5}`} fill="none" stroke={lighten(look.outfitLight, 0.3)} strokeWidth="4" strokeLinecap="round" />
            </>
          )}
          {outfit === "shirt" && (
            <>
              <path d="M186 310 L176 344 L210 326 Z" fill={look.outfitLight} stroke={line} strokeWidth="3" />
              <path d="M234 310 L244 344 L210 326 Z" fill={look.outfitLight} stroke={line} strokeWidth="3" />
              <line x1="210" y1="326" x2="210" y2="552" stroke={line} strokeWidth="3" opacity="0.8" />
              {[362, 404, 446, 488].map((cy) => (
                <circle key={cy} cx="210" cy={cy} r="4" fill={line} />
              ))}
            </>
          )}
          {outfit === "tee" && <path d="M184 310 Q210 332 236 310" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" />}
          {outfit === "kurti" && (
            <>
              <path d="M186 304 Q210 318 234 304 L234 324 Q210 336 186 324 Z" fill={look.outfitDark} stroke={line} strokeWidth="3" />
              <line x1="210" y1="330" x2="210" y2="430" stroke={line} strokeWidth="3" opacity="0.8" />
              {[350, 386, 422].map((cy) => (
                <circle key={cy} cx="210" cy={cy} r="4" fill={line} />
              ))}
              <path d="M146 520 L142 588 M274 520 L278 588" stroke={line} strokeWidth="3" opacity="0.55" />
              <path d="M132 500 Q150 508 150 500 M270 500 Q288 508 288 500" fill="none" stroke={look.outfitDark} strokeWidth="3" opacity="0.7" />
            </>
          )}

          {/* swaying hem */}
          <path
            d={
              longTunic
                ? `M104 560 Q210 ${576 + hemSway * 0.5} 316 560 L320 578 Q322 594 298 594 L122 594 Q98 594 100 578 Z`
                : `M116 528 Q210 ${544 + hemSway * 0.5} 304 528 L304 556 L116 556 Z`
            }
            fill={look.outfitDark}
            opacity="0.92"
          />
        </g>

        {/* ── neck + scarf ── */}
        <rect x="190" y="286" width="40" height="46" rx="15" fill={look.skinShade} />
        {acc === "scarf" && (
          <g transform={`rotate(${Math.sin(frame / 24) * 2.2} 210 312)`}>
            <rect x="160" y="292" width="100" height="34" rx="16" fill={accColor} stroke={accEdge} strokeWidth="3" />
            <path d={`M176 318 Q154 ${360 + Math.sin(frame / 18) * 6} 164 432 L190 426 Q180 366 194 322 Z`} fill={accColor} stroke={accEdge} strokeWidth="3" />
            <path d="M170 304 H250" stroke={accEdge} strokeWidth="2.5" opacity="0.45" />
          </g>
        )}

        {/* ── head group ── */}
        <g transform={`translate(0 ${headBob - jawDrop * 0.3}) rotate(${headTurn} 210 200)`}>
          {/* ears */}
          <ellipse cx="126" cy="204" rx="11" ry="16" fill="url(#mrSkin)" stroke={skinLine} strokeWidth="2.5" />
          <ellipse cx="294" cy="204" rx="11" ry="16" fill="url(#mrSkin)" stroke={skinLine} strokeWidth="2.5" />
          {acc === "earrings" && (
            <g fill={accColor} stroke={accEdge} strokeWidth="2">
              <circle cx="126" cy="224" r="7" />
              <circle cx="294" cy="224" r="7" />
              <path d="M126 232 l6 14 l-6 6 l-6 -6 z" />
              <path d="M294 232 l6 14 l-6 6 l-6 -6 z" />
            </g>
          )}

          {/* face */}
          <ellipse cx="210" cy="196" rx="86" ry="97" fill="url(#mrSkin)" stroke={skinLine} strokeWidth="3" />

          {/* fringe */}
          <path
            d="M124 198 Q112 98 210 78 Q308 98 296 198 Q292 156 266 142 Q256 178 212 168 Q168 178 154 142 Q128 156 124 198 Z"
            fill="url(#mrHair)"
            stroke={look.hairDark}
            strokeWidth="3"
          />

          {/* loose strands hugging the cheeks — length follows the hair style */}
          {(hairStyle === "wavy" || hairStyle === "long") && (
            <>
              <path
                d={`M134 208 q${-10 + hairSway * 0.5} ${hairStyle === "long" ? 74 : 54} 4 ${hairStyle === "long" ? 132 : 96} q-14 ${hairStyle === "long" ? -64 : -44} -4 ${hairStyle === "long" ? -132 : -96} z`}
                fill={look.hair}
                opacity="0.95"
              />
              <path
                d={`M286 208 q${10 - hairSway * 0.5} ${hairStyle === "long" ? 74 : 54} -4 ${hairStyle === "long" ? 132 : 96} q14 ${hairStyle === "long" ? -64 : -44} 4 ${hairStyle === "long" ? -132 : -96} z`}
                fill={look.hair}
                opacity="0.95"
              />
              <path d={`M150 210 Q142 ${hairStyle === "long" ? 300 : 262} 150 ${hairStyle === "long" ? 346 : 300}`} fill="none" stroke={look.hairDark} strokeWidth="5" strokeLinecap="round" />
              <path d={`M270 210 Q278 ${hairStyle === "long" ? 300 : 262} 270 ${hairStyle === "long" ? 346 : 300}`} fill="none" stroke={look.hairDark} strokeWidth="5" strokeLinecap="round" />
            </>
          )}
          {hairStyle === "ponytail" && (
            <path d={`M132 206 q${-6 + hairSway * 0.4} 40 2 74 q-10 -34 -2 -74 z`} fill={look.hair} opacity="0.95" />
          )}
          {hairStyle === "slick" && (
            <path d="M150 158 Q200 122 268 100" fill="none" stroke={look.hairLight} strokeWidth="4.5" strokeLinecap="round" opacity="0.55" />
          )}
          {/* soft highlight sweep */}
          <path d="M152 116 Q206 90 262 112" fill="none" stroke={look.hairLight} strokeWidth="5" strokeLinecap="round" opacity="0.6" />

          {headAccessory}

          {/* eyebrows */}
          <path
            d={expression === "panic" || expression === "surprised" ? "M154 162 Q174 152 194 160" : "M154 166 Q174 158 194 164"}
            stroke={brow}
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={expression === "panic" || expression === "surprised" ? "M226 160 Q246 152 266 162" : "M226 164 Q246 158 266 166"}
            stroke={brow}
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
          />

          {/* eyes — big expressive anime irises */}
          <g transform={`translate(0 198) scale(1 ${blink}) translate(0 -198)`}>
            {expression === "calm" ? (
              <g stroke={darken(look.eye, 0.2)} strokeWidth="4.5" strokeLinecap="round" fill="none">
                <path d="M164 198 Q176 206 188 198" />
                <path d="M232 198 Q244 206 256 198" />
              </g>
            ) : expression === "happy" ? (
              <g stroke={darken(look.eye, 0.2)} strokeWidth="4.5" strokeLinecap="round" fill="none">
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
                <path d="M160 184 Q176 176 192 184" stroke={brow} strokeWidth="4" fill="none" strokeLinecap="round" />
                <path d="M228 184 Q244 176 260 184" stroke={brow} strokeWidth="4" fill="none" strokeLinecap="round" />
              </g>
            )}
          </g>

          {/* nose */}
          <path d="M208 222 Q212 228 206 230" stroke={darken(look.skin, 0.24)} strokeWidth="2.5" fill="none" strokeLinecap="round" />

          {/* mouth — alive with speech */}
          {expression === "panic" || expression === "surprised" ? (
            <ellipse cx="210" cy={244 + jawDrop} rx={mouthRx} ry={mouthRy} fill="#8a4b3a" />
          ) : expression === "happy" ? (
            <path
              d={`M188 ${238 + jawDrop * 0.4} Q210 ${258 + jawDrop} 232 ${238 + jawDrop * 0.4}${talk > 0.4 ? ` Q210 ${244 + jawDrop} 188 ${238 + jawDrop * 0.4}` : ""}`}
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
              <g opacity={1 - sweatT} transform={`translate(${16 + sweatT * 22} ${-sweatT * 40})`}>
                <path d="M300 148 q-7 12 0 18 q7 -6 0 -18 z" fill="#8fd3f4" stroke="#5fb0d8" strokeWidth="2" />
              </g>
              <g opacity={1 - sweatT2} transform={`translate(${-20 - sweatT2 * 20} ${-sweatT2 * 34})`}>
                <path d="M108 172 q-6 10 0 15 q6 -5 0 -15 z" fill="#8fd3f4" stroke="#5fb0d8" strokeWidth="2" />
              </g>
            </g>
          )}

          {/* success sparkles */}
          {expression === "happy" && (
            <g opacity={sparkle}>
              <path d="M318 118 l4 9 9 1.5 -7 6 2 9 -8 -4.5 -8 4.5 2 -9 -7 -6 9 -1.5 z" fill={accColor} />
              <path d="M96 156 l3 7 7 1.2 -5.5 4.7 1.5 7 -6 -3.5 -6 3.5 1.5 -7 -5.5 -4.7 7 -1.2 z" fill="#ffffff" />
            </g>
          )}
        </g>

        {/* ── right arm (rests at her side, carries the configured prop) ── */}
        <g transform={`rotate(${-4 + Math.sin(frame / 22 + 1) * 3.6} 296 340)`}>
          {sleeve("M296 340 Q314 402 308 462", 32, 26, "mrR")}
          <path d="M294 446 Q308 452 322 446" fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="308" cy="472" rx="16" ry="15" fill="url(#mrSkin)" stroke={skinLine} strokeWidth="2.5" />
          {prop && <g transform={propBob}>{prop}</g>}
        </g>

        {/* ── left arm + gestures ── */}
        <g transform={`rotate(${armAngle} 130 342)`}>
          {sleeve("M130 342 Q112 404 118 462", 34, 28, "mrL")}
          <ellipse cx="118" cy="472" rx="16" ry="15" fill="url(#mrSkin)" stroke={skinLine} strokeWidth="2.5" />
          <path d="M106 446 Q118 452 130 446" fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};
