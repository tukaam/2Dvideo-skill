import React from "react";
import { useBeat, useSteppedFrame } from "../motion/motionContext";
import { armPerformance, bodyPerformance, lookAt, weightShift } from "../motion/performance";
import type { Gesture } from "../theme";
import { CAST } from "../castConfig";
import { darken, lighten } from "../cast";

/**
 * ChaiActor — ARYAN, the calm strategist. The host rig.
 *
 * The look is NOT frozen: every colour, hair style, glasses, outfit, accessory
 * and prop comes from `CAST.aryan` (src/castConfig.ts, generated per video from
 * --cast-aryan / --cast / --cast-file). The default is the house look — messy
 * jet-black hair with brown highlights, round silver glasses, sage utility
 * jacket, chai cup — and every field can be restyled without touching motion.
 *
 * Every render is alive (no static poses):
 *   - breathing, weight shift, body sway and periodic lean-in
 *   - head bob + slow head turns, blinking, glasses glint
 *   - jaw / lip movement while speaking
 *   - 7 arm gestures + walk-in / walk-out with step bob
 *   - hem + sleeve sway, steam / prop bob, chibi bounce, sparkles
 */
export interface ChaiActorProps {
  expression?: "calm" | "smirk" | "glint" | "sip" | "chibi";
  gesture?: Gesture;
  size?: number;
  /** 0..1 horizontal centre position of the character */
  x?: number;
  /** 0..1 vertical centre position of the character */
  y?: number;
  /** show the configured hand prop (chai / coffee / phone / book) */
  withCup?: boolean;
  flip?: boolean;
  /** true while this character owns the current voice line (drives lip sync) */
  speaking?: boolean;
  /** 0..1 walk-in progress, 0..1 walk-out progress */
  enter?: number;
  exit?: number;
}

/** Where the arm starts and where the gesture wants it to end up. */
const POSE_A: Record<Gesture, { rest: number; target: number }> = {
  idle: { rest: 4, target: 4 },
  sip: { rest: 4, target: 120 },
  point: { rest: 6, target: -46 },
  wave: { rest: 6, target: -122 },
  shrug: { rest: 4, target: -22 },
  hold: { rest: 4, target: -16 },
  think: { rest: 4, target: 126 },
};

/** Back-hair silhouette per hair style (behind the head). */
const HAIR_BACK: Record<string, string> = {
  messy:
    "M118 208 Q104 96 210 78 Q316 96 302 208 Q300 246 292 268 Q284 220 268 196 L152 196 Q136 220 128 268 Q120 246 118 208 Z",
  short:
    "M120 204 Q108 98 210 80 Q312 98 300 204 L296 236 Q286 214 266 196 L154 196 Q134 214 124 236 Z",
  spiky:
    "M114 214 L96 150 L118 162 L104 96 L140 124 L150 70 L186 102 L210 52 L234 102 L270 70 L280 124 L316 96 L302 162 L324 150 L306 214 Q298 246 290 266 Q282 220 266 196 L154 196 Q138 220 130 266 Q122 246 114 214 Z",
  slick:
    "M122 200 Q116 92 210 76 Q304 92 298 200 Q292 222 274 202 L146 202 Q128 222 122 200 Z",
  bun: "M122 204 Q112 100 210 82 Q308 100 298 204 Q292 224 274 200 L146 200 Q128 224 122 204 Z",
};

/** Front fringe per hair style. */
const FRINGE: Record<string, string> = {
  messy:
    "M120 190 Q112 88 210 74 Q308 88 300 190 Q296 150 268 138 Q258 176 212 166 Q172 176 154 140 Q128 150 120 190 Z",
  short:
    "M124 190 Q118 92 210 78 Q302 92 296 190 Q288 150 262 138 Q250 168 212 160 Q170 168 156 140 Q134 150 124 190 Z",
  spiky:
    "M120 190 L112 128 L144 148 L140 82 L176 114 L210 62 L244 114 L280 82 L276 148 L308 128 L300 190 L276 154 L258 172 L236 142 L212 170 L188 142 L166 172 L146 154 Z",
  slick:
    "M124 184 Q118 94 210 78 Q300 94 296 184 Q282 142 240 128 Q200 116 162 140 Q138 154 124 184 Z",
  bun: "M124 190 Q118 92 210 78 Q302 92 296 190 Q288 150 262 138 Q250 168 212 160 Q170 168 156 140 Q134 150 124 190 Z",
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

  /* ── resolved look for this video ── */
  const look = CAST.aryan;
  const hairStyle = HAIR_BACK[look.hairStyle] ? look.hairStyle : "messy";
  const skinLine = darken(look.skin, 0.2);
  const line = look.outfitLine;
  const outfit = look.outfit;
  const shortSleeve = outfit === "tee";
  const longTunic = outfit === "kurta";
  const acc = look.accessory;
  const accColor = look.accessoryColor;
  const accEdge = darken(accColor, 0.28);

  /* ---------------------------------------------------------- idle life */
  const breath = Math.sin(frame / 18) * 6.4;
  const sway = Math.sin(frame / 34) * 7;
  const headBob = Math.sin(frame / 24 + 0.8) * 4.6;
  const headTurn = Math.sin(frame / 47) * 3 + lookAt(lf, beat.hit - beat.start, beat.partner) * 12;
  const blink = blinkScale(frame);

  /* body performance for this shot: hop on the hit, squash on landing, lean in */
  const body = bodyPerformance(
    { lf, hit: beat.hit - beat.start, energy, duration: beat.duration },
    { hop: 34, lean: 5 }
  );
  const shift = weightShift(frame, 13);

  const isChibi = expression === "chibi";
  const bounce = isChibi ? Math.abs(Math.sin(frame / 8)) * -16 : 0;

  const tilt =
    (expression === "smirk" || expression === "glint"
      ? Math.sin(frame / 22) * 4
      : expression === "sip"
        ? Math.sin(frame / 30) * 4.4
        : sway * 0.55) + body.lean;

  /* --------------------------------------------------------- walk cycle */
  const ease = (v: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3);
  const inT = ease(enter);
  const outT = ease(exit);
  const side = x < 0.5 ? -1 : 1; // walk in from the nearer edge
  const travel = Math.max(1 - inT, outT);
  const slide = side * travel * 260;
  const stepBob = Math.abs(Math.sin(travel * Math.PI * 4)) * 18 * travel;

  /* -------------------------------------------------- glasses glint EFX */
  const glintPhase = (frame % 78) / 78;
  const glintOpacity =
    look.glasses === "none"
      ? 0
      : expression === "glint" || expression === "sip"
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
  const armAngle = gesture === "idle" ? 4 + Math.sin(frame / 26) * 4.5 : played.angle;
  /* Keep the prop upright for every gesture; a sip tips it only a little so the
     rim meets the lips without the cup becoming a mask over his face. */
  const cupRotate = -armAngle * (gesture === "sip" ? 0.92 : 0.96);
  const sipNudge = gesture === "sip" ? { x: 10, y: 44 } : { x: 0, y: 0 };
  const eyeStyle = expression === "sip" ? "closed" : isChibi ? "star" : "open";
  const width = size;
  const height = size * 1.48;

  /* secondary fabric physics */
  const hemSway = Math.sin(frame / 21) * 8.5 + sway * 1.6;
  const sleeveSway = Math.sin(frame / 15 + 1) * 4.5;
  const propBob = `translate(${Math.sin(frame / 25) * 2 + sipNudge.x} ${Math.sin(frame / 19) * 2 + sipNudge.y})`;

  const shellPath = longTunic
    ? "M150 316 Q138 320 132 352 L108 578 Q106 594 128 594 L292 594 Q314 594 312 578 L288 352 Q282 318 268 314 Q240 306 210 306 Q180 306 150 316 Z"
    : outfit === "hoodie"
      ? "M146 330 Q136 332 128 362 L112 540 Q110 556 130 556 L290 556 Q310 556 308 540 L292 362 Q286 334 274 330 Q242 318 210 318 Q178 318 146 330 Z"
      : outfit === "tee" || outfit === "shirt"
        ? "M158 318 Q150 322 146 350 L134 540 Q132 556 148 556 L272 556 Q288 556 286 540 L274 350 Q270 324 262 318 Q238 308 210 308 Q182 308 158 318 Z"
        : "M150 316 Q138 320 132 352 L112 540 Q110 556 130 556 L290 556 Q310 556 308 540 L296 352 Q288 318 272 314 Q240 306 210 306 Q180 306 150 316 Z";

  const sleeve = (d: string, outer: number, inner: number, key: string) =>
    shortSleeve ? (
      <g key={key}>
        <path d={d} fill="none" stroke={skinLine} strokeWidth={inner + 5} strokeLinecap="round" />
        <path d={d} fill="none" stroke="url(#arSkin)" strokeWidth={inner} strokeLinecap="round" />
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
      <g transform={`translate(268 116) rotate(${18 + Math.sin(frame / 30) * 2.5})`}>
        <rect x="-13" y="-5" width="29" height="10" rx="5" fill={accColor} stroke={accEdge} strokeWidth="2" />
        <rect x="-13" y="5" width="29" height="10" rx="5" fill={accColor} stroke={accEdge} strokeWidth="2" />
      </g>
    ) : acc === "bow" ? (
      <g transform={`translate(270 112) rotate(${Math.sin(frame / 28) * 4})`}>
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

  const prop =
    look.prop === "chai" ? (
      <g>
        <path
          d="M304 428 q11 -20 0 -40 q-11 -20 0 -40"
          stroke="#ffffff"
          strokeWidth="3.4"
          fill="none"
          opacity={0.4 + Math.sin(frame / 9) * 0.14}
          strokeLinecap="round"
        />
        <path d="M272 436 L336 436 L327 508 Q326 521 314 521 L294 521 Q282 521 281 508 Z" fill="url(#arCup)" stroke={darken(look.propColor, 0.28)} strokeWidth="3" />
        <path d="M336 452 q26 3 26 28 q0 25 -26 25" fill="none" stroke={darken(look.propColor, 0.28)} strokeWidth="8" strokeLinecap="round" />
        <ellipse cx="304" cy="438" rx="32" ry="8" fill="#c98a4b" />
        <path d="M282 452 L289 500" stroke="#ffffff" strokeWidth="4" opacity="0.5" strokeLinecap="round" />
      </g>
    ) : look.prop === "coffee" ? (
      <g>
        <path d="M304 404 q10 -18 0 -34 q10 -16 0 -30" stroke="#ffffff" strokeWidth="3.4" fill="none" opacity={0.36 + Math.sin(frame / 8) * 0.14} strokeLinecap="round" />
        <path d="M278 432 L330 432 L324 516 Q323 526 312 526 L296 526 Q285 526 284 516 Z" fill="url(#arCup)" stroke={darken(look.propColor, 0.32)} strokeWidth="3" />
        <rect x="273" y="418" width="62" height="16" rx="7" fill="#3b2a22" stroke="#241812" strokeWidth="2.5" />
        <rect x="280" y="460" width="48" height="26" rx="4" fill={lighten(look.propColor, 0.12)} stroke={darken(look.propColor, 0.32)} strokeWidth="2" opacity="0.9" />
        <path d="M330 448 q24 3 24 26 q0 23 -24 23" fill="none" stroke={darken(look.propColor, 0.32)} strokeWidth="7" strokeLinecap="round" />
      </g>
    ) : look.prop === "phone" ? (
      <g transform="rotate(-8 304 466)">
        <rect x="278" y="420" width="52" height="92" rx="11" fill="#1c2330" stroke="#0d1118" strokeWidth="3" />
        <rect x="284" y="429" width="40" height="72" rx="4" fill={lighten(look.propColor, 0.08)} />
        <rect x="290" y="438" width="22" height="5" rx="2.5" fill={darken(look.propColor, 0.35)} opacity="0.7" />
        <rect x="290" y="450" width="28" height="4" rx="2" fill={darken(look.propColor, 0.35)} opacity="0.5" />
        <circle cx="304" cy="505" r="3.5" fill="#3b4252" />
      </g>
    ) : look.prop === "book" ? (
      <g transform="rotate(-6 304 462)">
        <rect x="270" y="418" width="70" height="90" rx="6" fill={look.propColor} stroke={darken(look.propColor, 0.38)} strokeWidth="3" />
        <rect x="270" y="418" width="13" height="90" rx="3" fill={darken(look.propColor, 0.24)} />
        <path d="M293 442 H328 M293 458 H322 M293 474 H326" stroke={darken(look.propColor, 0.45)} strokeWidth="3" strokeLinecap="round" />
      </g>
    ) : null;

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
            <stop offset="0%" stopColor={look.outfitLight} />
            <stop offset="100%" stopColor={look.outfitDark} />
          </linearGradient>
          <linearGradient id="arSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={look.skin} />
            <stop offset="100%" stopColor={look.skinShade} />
          </linearGradient>
          <linearGradient id="arHair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={lighten(look.hair, 0.06)} />
            <stop offset="55%" stopColor={look.hairDark} />
            <stop offset="100%" stopColor={look.hair} />
          </linearGradient>
          <linearGradient id="arCup" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={look.propColor} />
            <stop offset="100%" stopColor={darken(look.propColor, 0.14)} />
          </linearGradient>
          <filter id="arShadow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
        </defs>

        {/* contact shadow so the character never looks like it floats */}
        <ellipse cx="210" cy="600" rx="116" ry="17" fill="rgba(0,0,0,0.3)" filter="url(#arShadow)" />

        {/* ── back hair (behind head, sways with the head) ── */}
        <g transform={`rotate(${headTurn * 0.4} 210 200) translate(0 ${headBob * 0.4})`}>
          <path d={HAIR_BACK[hairStyle]} fill="url(#arHair)" stroke={look.hairDark} strokeWidth="2.5" />
          {hairStyle === "bun" && (
            <g>
              <circle cx="210" cy="58" r="36" fill="url(#arHair)" stroke={look.hairDark} strokeWidth="3" />
              <path d="M186 56 Q210 36 236 56" fill="none" stroke={look.hairLight} strokeWidth="5" strokeLinecap="round" opacity="0.75" />
            </g>
          )}
        </g>

        {/* ── legs + shoes ── */}
        <g>
          <rect x="168" y="500" width="34" height="86" rx="14" fill={look.pants} />
          <rect x="218" y="500" width="34" height="86" rx="14" fill={look.pants} />
          <ellipse cx="180" cy="594" rx="26" ry="12" fill={look.shoes} />
          <ellipse cx="240" cy="594" rx="26" ry="12" fill={look.shoes} />
        </g>

        {/* ── torso: outfit from the cast config ── */}
        <g transform={`rotate(${tilt * 0.35} 210 400)`}>
          {/* inner top under an open jacket */}
          {outfit === "jacket" && <path d="M178 318 L242 318 L250 452 L170 452 Z" fill={look.inner} />}
          {/* hood behind the neck for hoodies */}
          {outfit === "hoodie" && (
            <path d="M154 334 Q210 280 266 334 Q240 352 210 352 Q180 352 154 334 Z" fill={look.outfitDark} stroke={line} strokeWidth="4" />
          )}
          {/* shell */}
          <path d={shellPath} fill="url(#arJacket)" stroke={line} strokeWidth="4" />

          {outfit === "jacket" && (
            <>
              <path d="M178 318 L162 402 L186 392 Z" fill={look.outfitDark} stroke={line} strokeWidth="3" />
              <path d="M242 318 L258 402 L234 392 Z" fill={look.outfitDark} stroke={line} strokeWidth="3" />
              <rect x="256" y="416" width="30" height="24" rx="5" fill="none" stroke={line} strokeWidth="3" />
              <circle cx="176" cy="452" r="4.5" fill={line} />
            </>
          )}
          {outfit === "hoodie" && (
            <>
              <path d="M164 470 Q210 456 256 470 L250 530 Q210 540 170 530 Z" fill={look.outfitDark} stroke={line} strokeWidth="3.5" opacity="0.9" />
              <path d={`M190 318 Q186 ${348 + Math.sin(frame / 14) * 4} 192 ${382 + Math.sin(frame / 14) * 5}`} fill="none" stroke={lighten(look.outfitLight, 0.35)} strokeWidth="4" strokeLinecap="round" />
              <path d={`M230 318 Q234 ${348 + Math.sin(frame / 14 + 1) * 4} 228 ${382 + Math.sin(frame / 14 + 1) * 5}`} fill="none" stroke={lighten(look.outfitLight, 0.35)} strokeWidth="4" strokeLinecap="round" />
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
          {outfit === "kurta" && (
            <>
              <path d="M186 304 Q210 318 234 304 L234 324 Q210 336 186 324 Z" fill={look.outfitDark} stroke={line} strokeWidth="3" />
              <line x1="210" y1="330" x2="210" y2="420" stroke={line} strokeWidth="3" opacity="0.8" />
              {[348, 382, 416].map((cy) => (
                <circle key={cy} cx="210" cy={cy} r="4" fill={line} />
              ))}
              <path d="M150 520 L146 588 M270 520 L274 588" stroke={line} strokeWidth="3" opacity="0.55" />
            </>
          )}

          {/* swaying hem (secondary motion) */}
          <path
            d={
              longTunic
                ? `M110 560 Q210 ${574 + hemSway * 0.5} 310 560 L312 578 Q314 594 292 594 L128 594 Q106 594 108 578 Z`
                : `M118 528 Q210 ${544 + hemSway * 0.5} 302 528 L302 556 L118 556 Z`
            }
            fill={look.outfitDark}
            opacity="0.9"
          />
        </g>

        {/* ── left arm (rests at the side, sways) ── */}
        <g transform={`rotate(${-4 + Math.sin(frame / 20) * 3.6} 150 340)`}>
          {sleeve("M150 340 Q132 402 138 462", 32, 26, "arL")}
          <ellipse cx="138" cy="472" rx="15" ry="14" fill="url(#arSkin)" stroke={skinLine} strokeWidth="2.5" />
        </g>

        {/* ── neck + scarf ── */}
        <rect x="190" y="286" width="40" height="46" rx="15" fill={look.skinShade} />
        {acc === "scarf" && (
          <g transform={`rotate(${Math.sin(frame / 24) * 2.2} 210 312)`}>
            <rect x="160" y="292" width="100" height="34" rx="16" fill={accColor} stroke={accEdge} strokeWidth="3" />
            <path d={`M244 318 Q266 ${360 + Math.sin(frame / 18) * 6} 256 432 L230 426 Q240 366 226 322 Z`} fill={accColor} stroke={accEdge} strokeWidth="3" />
            <path d="M170 304 H250" stroke={accEdge} strokeWidth="2.5" opacity="0.45" />
          </g>
        )}

        {/* ── head group (bobs, turns, chibi-enlarges) ── */}
        <g
          transform={`translate(0 ${headBob - jawDrop * 0.35}) rotate(${headTurn} 210 200) translate(210 240) scale(${isChibi ? 1.12 : 1}) translate(-210 -240)`}
        >
          {/* ears */}
          <ellipse cx="124" cy="204" rx="12" ry="17" fill="url(#arSkin)" stroke={skinLine} strokeWidth="2.5" />
          <ellipse cx="296" cy="204" rx="12" ry="17" fill="url(#arSkin)" stroke={skinLine} strokeWidth="2.5" />
          {acc === "earrings" && (
            <g fill={accColor} stroke={accEdge} strokeWidth="2">
              <circle cx="124" cy="226" r="7" />
              <circle cx="296" cy="226" r="7" />
              <path d="M124 234 l6 14 l-6 6 l-6 -6 z" />
              <path d="M296 234 l6 14 l-6 6 l-6 -6 z" />
            </g>
          )}

          {/* face */}
          <ellipse cx="210" cy="196" rx="88" ry="98" fill="url(#arSkin)" stroke={skinLine} strokeWidth="3" />

          {/* fringe + per-style accents */}
          <path d={FRINGE[hairStyle]} fill="url(#arHair)" stroke={look.hairDark} strokeWidth="3" />
          {(hairStyle === "messy" || hairStyle === "spiky") && (
            <>
              <path d="M262 92 Q292 106 298 136" fill="none" stroke={look.hairDark} strokeWidth="10" strokeLinecap="round" />
              <path d="M136 96 Q118 116 116 142" fill="none" stroke={look.hairDark} strokeWidth="9" strokeLinecap="round" />
            </>
          )}
          {hairStyle === "slick" && (
            <>
              <path d="M148 158 Q198 118 272 98" fill="none" stroke={look.hairDark} strokeWidth="5" strokeLinecap="round" opacity="0.55" />
              <path d="M160 176 Q206 140 282 122" fill="none" stroke={look.hairLight} strokeWidth="4.5" strokeLinecap="round" opacity="0.6" />
            </>
          )}
          {/* highlights in the configured hair-light colour */}
          <path d="M156 108 Q206 86 254 110" fill="none" stroke={look.hairLight} strokeWidth="6" opacity="0.75" strokeLinecap="round" />
          <path d="M140 150 Q168 126 196 132" fill="none" stroke={look.hairLight} strokeWidth="4" opacity="0.6" strokeLinecap="round" />
          <path d="M246 142 Q272 128 286 148" fill="none" stroke={look.hairLight} strokeWidth="4" opacity="0.55" strokeLinecap="round" />

          {headAccessory}

          {/* eyebrows */}
          <path d="M156 166 Q176 158 196 165" stroke={look.hairDark} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M224 165 Q244 158 264 166" stroke={look.hairDark} strokeWidth="5" fill="none" strokeLinecap="round" />

          {/* glasses — round, square or none */}
          {look.glasses === "round" && (
            <>
              <circle cx="176" cy="196" r="31" fill="rgba(255,255,255,0.12)" stroke={look.glassesColor} strokeWidth="5" />
              <circle cx="244" cy="196" r="31" fill="rgba(255,255,255,0.12)" stroke={look.glassesColor} strokeWidth="5" />
              <line x1="207" y1="196" x2="213" y2="196" stroke={look.glassesColor} strokeWidth="5" />
              <line x1="145" y1="192" x2="126" y2="198" stroke={look.glassesColor} strokeWidth="4" />
              <line x1="275" y1="192" x2="294" y2="198" stroke={look.glassesColor} strokeWidth="4" />
            </>
          )}
          {look.glasses === "square" && (
            <>
              <rect x="145" y="168" width="62" height="56" rx="9" fill="rgba(255,255,255,0.12)" stroke={look.glassesColor} strokeWidth="5.5" />
              <rect x="213" y="168" width="62" height="56" rx="9" fill="rgba(255,255,255,0.12)" stroke={look.glassesColor} strokeWidth="5.5" />
              <line x1="207" y1="194" x2="213" y2="194" stroke={look.glassesColor} strokeWidth="5.5" />
              <line x1="145" y1="190" x2="126" y2="198" stroke={look.glassesColor} strokeWidth="4" />
              <line x1="275" y1="190" x2="294" y2="198" stroke={look.glassesColor} strokeWidth="4" />
            </>
          )}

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
                <ellipse cx="176" cy="198" rx="7" ry="10" fill={look.eye} />
                <ellipse cx="244" cy="198" rx="7" ry="10" fill={look.eye} />
                <circle cx="178" cy="194" r="2.2" fill="#ffffff" />
                <circle cx="246" cy="194" r="2.2" fill="#ffffff" />
              </g>
            )}
            {eyeStyle === "closed" && (
              <g stroke={look.eye} strokeWidth="4.5" strokeLinecap="round" fill="none">
                <path d="M166 198 Q176 205 186 198" />
                <path d="M234 198 Q244 205 254 198" />
              </g>
            )}
            {eyeStyle === "star" && (
              <g fill={look.eye}>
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

        {/* ── right arm + gestures + configured prop ── */}
        <g transform={`rotate(${armAngle} 288 340)`}>
          {/* the sleeve starts inside the shell, so the rounded top always
              overlaps fabric and no seam opens when the arm swings */}
          {sleeve("M288 340 Q310 400 302 462", 34, 28, "arR")}
          <path d="M296 396 Q310 402 306 420" fill="none" stroke={line} strokeWidth="6" strokeLinecap="round" opacity={0.5 + Math.sin(frame / 15) * 0.15} />
          <ellipse cx="304" cy="470" rx="16" ry="15" fill="url(#arSkin)" stroke={skinLine} strokeWidth="2.5" />

          {withCup && prop && <g transform={`rotate(${cupRotate} 304 474) ${propBob}`}>{prop}</g>}
        </g>
      </svg>
    </div>
  );
};
