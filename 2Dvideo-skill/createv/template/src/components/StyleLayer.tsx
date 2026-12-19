import React from "react";
import { useCurrentFrame } from "remotion";
import type { Skin } from "../style";

/**
 * StyleLayer — the print/paper treatment for a style preset.
 *
 * Three passes, because a print style is a *world*, a *finish* and a *sheet*.
 * Tinting the cast is how style presets end up looking like a sepia Instagram
 * filter, so the cast stays in its configured colours and the print happens
 * around it:
 *
 *   variant="ground"   z3, above the backdrop, below the cast. Paper stock, ink
 *                      duotone, second plate, halftone, drafting grid + the
 *                      style's own motif (ink brushwork + seal, woodblock waves
 *                      + sun, riso dot plates, blueprint wireframe, newsprint
 *                      half-tone). This is what makes the world read as a print.
 *   variant="finish"   above the cast, moves with the camera. Plate drift, light
 *                      halftone, ink pooling at the frame edge, stock vignette.
 *   variant="frame"    fixed to the screen, above the stage. Print frames and
 *                      marks that should not pan away with the camera: ukiyo-e
 *                      border + cartouche, riso crop marks + colour bar,
 *                      blueprint sheet border + title block, newsprint stamp.
 *
 * `anime` renders nothing at all — the house look is the template's own.
 */
export const StyleLayer: React.FC<{ skin: Skin; variant?: "ground" | "finish" | "frame" }> = ({
  skin,
  variant = "ground",
}) => {
  const frame = useCurrentFrame();
  if (skin.id === "anime") return null;
  if (variant === "frame") return <Frame skin={skin} frame={frame} />;
  if (variant === "finish") return <Finish skin={skin} frame={frame} />;
  return <Ground skin={skin} frame={frame} />;
};

/* ================================================================== GROUND */
const Ground: React.FC<{ skin: Skin; frame: number }> = ({ skin, frame }) => (
  <div style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none", overflow: "hidden" }}>
    {skin.paper && (
      <>
        {/* paper stock multiplies over the world so the scene sits *on* the sheet */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: skin.paper.base,
            opacity: skin.paper.opacity,
            mixBlendMode: "multiply",
          }}
        />
        {/* paper fibre: a 4 px tooth, not a scan line */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: skin.paper.fiber,
            mixBlendMode: "multiply",
            background:
              "repeating-linear-gradient(96deg, rgba(255,255,255,0.75) 0 1px, rgba(24,18,10,0.4) 1px 2px, rgba(255,255,255,0) 2px 4px)",
          }}
        />
      </>
    )}

    {skin.duotone && (
      <>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: skin.duotone.shadow,
            opacity: skin.duotone.shadowOpacity,
            mixBlendMode: "multiply",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: skin.duotone.light,
            opacity: skin.duotone.lightOpacity,
            mixBlendMode: "screen",
          }}
        />
      </>
    )}

    {/* second ink plate, nudged a few pixels: the print-style giveaway */}
    {skin.plate && (
      <div
        style={{
          position: "absolute",
          inset: -14,
          transform: `translate(${skin.plate.dx}px, ${skin.plate.dy}px)`,
          background: skin.plate.color,
          opacity: skin.plate.opacity,
          mixBlendMode: "multiply",
        }}
      />
    )}

    {skin.halftone && (
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: skin.halftone.opacity,
          mixBlendMode: "multiply",
          backgroundImage: `radial-gradient(circle, ${skin.halftone.color} ${skin.halftone.size}px, transparent ${skin.halftone.size + 0.6}px)`,
          backgroundSize: `${skin.halftone.gap}px ${skin.halftone.gap}px`,
          backgroundPosition: "0 0",
        }}
      />
    )}

    {skin.grid && skin.id !== "blueprint" && (
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: skin.grid.opacity,
          backgroundImage: `linear-gradient(${skin.grid.color} 1px, transparent 1px), linear-gradient(90deg, ${skin.grid.color} 1px, transparent 1px)`,
          backgroundSize: `${skin.grid.size}px ${skin.grid.size}px`,
        }}
      />
    )}

    {skin.id === "inkwash" && <InkGround frame={frame} />}
    {skin.id === "ukiyoe" && <UkiyoGround frame={frame} />}
    {skin.id === "riso" && <RisoGround frame={frame} />}
    {skin.id === "blueprint" && <BlueprintGround frame={frame} skin={skin} />}
    {skin.id === "newsprint" && <NewsGround frame={frame} />}
  </div>
);

/* ------------------------------------------------------------- ink wash motif */
const InkGround: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = Math.sin(frame / 70) * 12;
  const breathe = Math.sin(frame / 46) * 0.04;
  return (
    <svg
      viewBox="0 0 1080 1920"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <defs>
        <filter id="cvInkWet" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id="cvInkWetSm" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <linearGradient id="cvInkMist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4ecd9" stopOpacity="0" />
          <stop offset="100%" stopColor="#f4ecd9" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* distant mountains, three wet ink washes fading into the mist */}
      <g filter="url(#cvInkWet)">
        <path
          d="M-80 1500 Q 140 1200 330 1370 Q 470 1180 660 1380 Q 840 1210 1160 1450 L1160 1720 L-80 1720 Z"
          fill="#33424e"
          opacity={0.2 + breathe}
          transform={`translate(${drift} 0)`}
        />
        <path
          d="M-80 1580 Q 190 1310 420 1480 Q 640 1280 860 1490 Q 990 1400 1160 1530 L1160 1780 L-80 1780 Z"
          fill="#1f2c37"
          opacity="0.18"
          transform={`translate(${-drift * 0.6} 0)`}
        />
        <path
          d="M-80 1660 Q 260 1470 520 1590 Q 780 1470 1160 1620 L1160 1820 L-80 1820 Z"
          fill="#141d25"
          opacity="0.2"
          transform={`translate(${drift * 0.3} 0)`}
        />
      </g>
      <rect x="0" y="1260" width="1080" height="420" fill="url(#cvInkMist)" opacity="0.5" />

      {/* wet ink pooling in the corners */}
      <g filter="url(#cvInkWet)">
        <ellipse cx={90 + drift * 0.5} cy="150" rx="250" ry="165" fill="#1b2732" opacity="0.22" transform="rotate(-16 90 150)" />
        <ellipse cx={1000 - drift * 0.4} cy="1740" rx="270" ry="180" fill="#1b2732" opacity="0.2" transform="rotate(12 1000 1740)" />
      </g>

      {/* sweeping brush strokes — tapered, dry-brushed, slightly blurred */}
      <g filter="url(#cvInkWetSm)" transform={`translate(${drift * 0.45} 0)`}>
        <path
          d="M1140 178 C 930 152 790 206 610 186 C 470 170 380 194 300 232 C 450 238 560 218 700 232 C 850 248 990 238 1140 228 Z"
          fill="#17212b"
          opacity="0.5"
        />
        <path
          d="M1140 314 C 970 306 860 334 700 318 C 600 308 520 328 468 350 C 590 356 690 344 810 356 C 920 366 1030 360 1140 350 Z"
          fill="#17212b"
          opacity="0.3"
        />
        <path
          d="M-60 1626 C 150 1582 320 1606 490 1650 C 330 1668 170 1660 -60 1690 Z"
          fill="#17212b"
          opacity="0.28"
        />
      </g>

      {/* bamboo branch in the top-left, swaying almost imperceptibly */}
      <g
        transform={`rotate(${Math.sin(frame / 57) * 1.5} 80 520)`}
        stroke="#1a2530"
        fill="none"
        strokeLinecap="round"
        opacity="0.5"
      >
        <path d="M58 790 Q92 480 152 148" strokeWidth="12" />
        <path d="M66 618 Q124 574 196 532" strokeWidth="6.5" />
        <path d="M98 378 Q160 336 238 304" strokeWidth="6.5" />
        <path d="M150 150 Q124 100 142 48 Q178 96 150 150 Z" fill="#1a2530" stroke="none" />
        <path d="M196 532 q64 -32 124 -22 q-60 32 -124 22 z" fill="#1a2530" stroke="none" />
        <path d="M190 520 q50 34 88 62 q-66 -10 -88 -62 z" fill="#1a2530" stroke="none" />
        <path d="M238 304 q66 -26 126 -8 q-64 28 -126 8 z" fill="#1a2530" stroke="none" />
        <path d="M232 300 q52 38 92 66 q-68 -10 -92 -66 z" fill="#1a2530" stroke="none" />
        <path d="M140 200 q-42 -16 -64 -52 q44 12 64 52 z" fill="#1a2530" stroke="none" />
      </g>

      {/* ink splatter */}
      <g fill="#17212b" opacity="0.25">
        <circle cx="352" cy="290" r="7" />
        <circle cx="398" cy="334" r="4" />
        <circle cx="318" cy="352" r="3" />
        <circle cx="880" cy="360" r="5" />
        <circle cx="930" cy="392" r="3" />
        <circle cx="120" cy="1230" r="5" />
        <circle cx="86" cy="1288" r="3" />
      </g>

      {/* red hanko seal — the one warm accent in the whole sheet */}
      <g transform="translate(924 150) rotate(3)">
        <rect width="92" height="92" rx="9" fill="#b0362a" opacity="0.9" />
        <g fill="#f6ecd8" opacity="0.93">
          <rect x="16" y="16" width="12" height="60" rx="2" />
          <rect x="38" y="16" width="38" height="12" rx="2" />
          <rect x="38" y="40" width="38" height="12" rx="2" />
          <rect x="38" y="64" width="26" height="12" rx="2" />
        </g>
      </g>
    </svg>
  );
};

/* --------------------------------------------------------------- ukiyo-e motif */
const UkiyoGround: React.FC<{ frame: number }> = ({ frame }) => {
  const cloudA = Math.sin(frame / 70) * 18;
  const cloudB = -Math.sin(frame / 86 + 1) * 24;
  return (
    <svg
      viewBox="0 0 1080 1920"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <defs>
        <linearGradient id="ukBokashi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14284f" stopOpacity="0.72" />
          <stop offset="55%" stopColor="#1b3560" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#1b3560" stopOpacity="0" />
        </linearGradient>
        <pattern id="ukSeigaiha" width="120" height="60" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#12264c" strokeWidth="4">
            <circle cx="0" cy="60" r="52" />
            <circle cx="0" cy="60" r="38" />
            <circle cx="0" cy="60" r="24" />
            <circle cx="0" cy="60" r="10" />
            <circle cx="120" cy="60" r="52" />
            <circle cx="120" cy="60" r="38" />
            <circle cx="120" cy="60" r="24" />
            <circle cx="120" cy="60" r="10" />
            <circle cx="60" cy="30" r="52" />
            <circle cx="60" cy="30" r="38" />
            <circle cx="60" cy="30" r="24" />
            <circle cx="60" cy="30" r="10" />
            <circle cx="60" cy="90" r="52" />
            <circle cx="60" cy="90" r="38" />
            <circle cx="60" cy="90" r="24" />
            <circle cx="60" cy="90" r="10" />
          </g>
        </pattern>
        <pattern id="ukWoodgrain" width="220" height="28" patternUnits="userSpaceOnUse">
          <path d="M0 14 Q55 8 110 14 T220 14" fill="none" stroke="#6b4d26" strokeWidth="1.6" />
        </pattern>
      </defs>

      {/* bokashi top band: hand-inked indigo dusk */}
      <rect x="0" y="0" width="1080" height="640" fill="url(#ukBokashi)" />

      {/* the vermilion sun with a carved ring */}
      <circle cx="822" cy="318" r="150" fill="#b8362c" opacity="0.9" />
      <circle cx="822" cy="318" r="174" fill="none" stroke="#b8362c" strokeWidth="6" opacity="0.5" />

      {/* stylised kasumi cloud bars drifting across the sky */}
      <g transform={`translate(${cloudA} 0)`} fill="#f6e7c2" opacity="0.62">
        <rect x="-60" y="430" width="560" height="52" rx="26" />
        <rect x="120" y="502" width="460" height="42" rx="21" />
        <rect x="40" y="560" width="360" height="36" rx="18" />
      </g>
      <g transform={`translate(${cloudB} 0)`} fill="#1e3a63" opacity="0.32">
        <rect x="560" y="600" width="620" height="46" rx="23" />
        <rect x="760" y="666" width="420" height="38" rx="19" />
        <rect x="640" y="724" width="300" height="32" rx="16" />
      </g>

      {/* seigaiha wave band along the bottom: the woodblock sea */}
      <rect x="0" y="1470" width="1080" height="450" fill="#1e3a63" opacity="0.22" />
      <rect x="0" y="1470" width="1080" height="450" fill="url(#ukSeigaiha)" opacity="0.5" />
      <rect x="0" y="1464" width="1080" height="8" fill="#16264a" opacity="0.55" />

      {/* woodgrain of the block */}
      <rect x="0" y="0" width="1080" height="1920" fill="url(#ukWoodgrain)" opacity="0.2" />
    </svg>
  );
};

/* ------------------------------------------------------------- risograph motif */
const RisoGround: React.FC<{ frame: number }> = ({ frame }) => {
  const jx = Math.sin(frame / 7) * 0.9;
  const jy = Math.cos(frame / 9) * 0.7;
  return (
    <>
      {/* two flat spot-ink fields: fluoro pink and teal, printed as solid shapes */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 16% 22%, rgba(255,47,122,0.55) 0%, rgba(255,47,122,0.2) 30%, rgba(255,47,122,0) 54%)",
          mixBlendMode: "screen",
          opacity: 0.5,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 86% 78%, rgba(18,169,189,0.55) 0%, rgba(18,169,189,0.18) 32%, rgba(18,169,189,0) 58%)",
          mixBlendMode: "multiply",
          opacity: 0.55,
        }}
      />
      {/* hard-edged riso shapes */}
      <div
        style={{
          position: "absolute",
          left: "-12%",
          top: "6%",
          width: 560,
          height: 560,
          borderRadius: "50%",
          background: "#ff2f7a",
          opacity: 0.16,
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "22%",
          background: "#12a9bd",
          opacity: 0.16,
          mixBlendMode: "multiply",
        }}
      />

      {/* the two halftone plates, out of register with each other */}
      <div
        style={{
          position: "absolute",
          inset: -14,
          transform: `translate(${4 + jx}px, ${-3 + jy}px)`,
          backgroundImage: "radial-gradient(circle, #ff2f7a 2.8px, transparent 3.2px)",
          backgroundSize: "11px 11px",
          mixBlendMode: "multiply",
          opacity: 0.2,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -14,
          transform: `translate(${-4 - jx}px, ${2 - jy}px)`,
          backgroundImage: "radial-gradient(circle, #12a9bd 2.5px, transparent 2.9px)",
          backgroundSize: "11px 11px",
          backgroundPosition: "5px 5px",
          mixBlendMode: "multiply",
          opacity: 0.17,
        }}
      />
    </>
  );
};

/* ------------------------------------------------------------- blueprint motif */
const BlueprintGround: React.FC<{ frame: number; skin: Skin }> = ({ frame, skin }) => {
  const scan = (frame * 5) % 1920;
  const gs = skin.grid?.size ?? 40;
  return (
    <>
      {/* bright cyan glow behind the subject, like a backlit drafting table */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 42%, rgba(94,170,255,0.34) 0%, rgba(24,86,170,0.12) 44%, rgba(0,0,0,0) 70%)",
          mixBlendMode: "screen",
        }}
      />
      {/* minor grid (skin) + major grid every 5 cells */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: skin.grid?.opacity ?? 0.32,
          backgroundImage: `linear-gradient(${skin.grid?.color ?? "#cfe9ff"} 1px, transparent 1px), linear-gradient(90deg, ${skin.grid?.color ?? "#cfe9ff"} 1px, transparent 1px)`,
          backgroundSize: `${gs}px ${gs}px`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.36,
          backgroundImage:
            "linear-gradient(rgba(205,235,255,0.75) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(205,235,255,0.75) 1.5px, transparent 1.5px)",
          backgroundSize: `${gs * 5}px ${gs * 5}px`,
        }}
      />

      <svg
        viewBox="0 0 1080 1920"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <g stroke="#d6ecff" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.5">
          {/* isometric wireframe cube (top-left) */}
          <g transform="translate(196 392)">
            <path d="M-78 -42 L0 -82 L78 -42 L0 -2 Z" />
            <path d="M-78 -42 L-78 34 L0 74 L78 34 L78 -42" />
            <path d="M0 -2 L0 74" />
            <path d="M-78 34 L0 -6 L78 34" strokeDasharray="7 8" opacity="0.55" />
            <path d="M-78 -42 L-78 -120 L0 -160 L78 -120 L78 -42" opacity="0.35" />
            <path d="M0 -82 L0 -160" opacity="0.35" />
            <circle cx="-78" cy="-42" r="4" fill="#d6ecff" />
            <circle cx="78" cy="34" r="4" fill="#d6ecff" />
            <circle cx="0" cy="74" r="4" fill="#d6ecff" />
          </g>

          {/* rotating gear callout (top-right) */}
          <g transform={`rotate(${frame * 0.35} 884 430)`}>
            <circle cx="884" cy="430" r="118" />
            <circle cx="884" cy="430" r="86" />
            <circle cx="884" cy="430" r="34" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * Math.PI) / 6;
              return (
                <line
                  key={i}
                  x1={884 + Math.cos(a) * 104}
                  y1={430 + Math.sin(a) * 104}
                  x2={884 + Math.cos(a) * 136}
                  y2={430 + Math.sin(a) * 136}
                  strokeWidth="9"
                />
              );
            })}
          </g>

          {/* vertical + horizontal dimensions */}
          <g opacity="0.75" strokeWidth="2.4">
            <line x1="62" y1="600" x2="62" y2="1400" />
            <line x1="44" y1="600" x2="80" y2="600" />
            <line x1="44" y1="1400" x2="80" y2="1400" />
            <path d="M62 622 L54 646 L70 646 Z M62 1378 L54 1354 L70 1354 Z" fill="#d6ecff" stroke="none" />
            <line x1="110" y1="1438" x2="980" y2="1438" />
            <line x1="110" y1="1418" x2="110" y2="1458" />
            <line x1="980" y1="1418" x2="980" y2="1458" />
            <path d="M130 1438 L154 1430 L154 1446 Z M960 1438 L936 1430 L936 1446 Z" fill="#d6ecff" stroke="none" />
          </g>

          {/* datum circle with crosshair */}
          <g opacity="0.55">
            <circle cx="248" cy="1220" r="86" />
            <circle cx="248" cy="1220" r="12" />
            <line x1="140" y1="1220" x2="356" y2="1220" strokeDasharray="10 10" />
            <line x1="248" y1="1112" x2="248" y2="1328" strokeDasharray="10 10" />
          </g>
        </g>

        <g fill="#d9efff" fontFamily="Consolas, Courier New, monospace" fontSize="24" fontWeight="700" opacity="0.82" letterSpacing="2">
          <text x="84" y="590">1920</text>
          <text x="480" y="1422">1080</text>
          <text x="700" y="300">SECTION A-A</text>
          <text x="742" y="332" fontSize="20" opacity="0.8">Ø 240 / R 86</text>
          <text x="360" y="1196" fontSize="20">DATUM B</text>
        </g>

        {/* plotter scan line drifting down the sheet */}
        <rect x="0" y={scan} width="1080" height="3" fill="#a9e6ff" opacity="0.4" />
        <rect x="0" y={scan - 46} width="1080" height="46" fill="url(#cvScanFade)" opacity="0.2" />
        <defs>
          <linearGradient id="cvScanFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a9e6ff" stopOpacity="0" />
            <stop offset="100%" stopColor="#a9e6ff" stopOpacity="1" />
          </linearGradient>
        </defs>
      </svg>
    </>
  );
};

/* ------------------------------------------------------------- newsprint motif */
const NewsGround: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = Math.sin(frame / 80) * 5;
  return (
    <>
      {/* aged stock: foxing stains and a coffee ring */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: [
            "radial-gradient(circle at 6% 10%, rgba(112,76,38,0.34) 0%, rgba(112,76,38,0) 24%)",
            "radial-gradient(circle at 96% 92%, rgba(104,70,34,0.34) 0%, rgba(104,70,34,0) 26%)",
            "radial-gradient(circle at 88% 6%, rgba(120,84,42,0.22) 0%, rgba(120,84,42,0) 18%)",
            "radial-gradient(circle at 4% 88%, rgba(120,84,42,0.22) 0%, rgba(120,84,42,0) 18%)",
          ].join(", "),
        }}
      />
      <div
        style={{
          position: "absolute",
          right: "-6%",
          top: "38%",
          width: 330,
          height: 330,
          borderRadius: "50%",
          border: "16px solid rgba(112,74,34,0.16)",
          transform: `translateX(${drift}px) rotate(-8deg)`,
        }}
      />
    </>
  );
};

/* ================================================================== FINISH */
const Finish: React.FC<{ skin: Skin; frame: number }> = ({ skin, frame }) => {
  const jx = Math.sin(frame / 7) * 0.8;
  const jy = Math.cos(frame / 9) * 0.6;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 6, pointerEvents: "none", overflow: "hidden" }}>
      {/* registration drift of the second plate, at a whisper */}
      {skin.plate && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: skin.plate.color,
            opacity: skin.plate.opacity * 0.4,
            mixBlendMode: "multiply",
            transform: `translate(${skin.plate.dx * 0.25}px, ${skin.plate.dy * 0.25}px)`,
          }}
        />
      )}

      {/* riso finish: a light overprint of both dot plates unifies the cast with the sheet */}
      {skin.id === "riso" && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "radial-gradient(circle, #ff2f7a 2.2px, transparent 2.6px)",
              backgroundSize: "11px 11px",
              transform: `translate(${jx}px, ${jy}px)`,
              opacity: 0.06,
              mixBlendMode: "multiply",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "radial-gradient(circle, #12a9bd 2px, transparent 2.4px)",
              backgroundSize: "11px 11px",
              backgroundPosition: "5px 5px",
              transform: `translate(${-jx}px, ${-jy}px)`,
              opacity: 0.05,
              mixBlendMode: "multiply",
            }}
          />
        </>
      )}

      {/* newsprint finish: halftone overprint + a red editor's stamp */}
      {skin.id === "newsprint" && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "radial-gradient(circle, #1d160d 2.3px, transparent 2.7px)",
              backgroundSize: "8px 8px",
              opacity: 0.045,
              mixBlendMode: "multiply",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: 64,
              top: 250,
              width: 164,
              height: 164,
              borderRadius: "50%",
              border: "7px solid #a8261c",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "#a8261c",
              fontFamily: '"Georgia", "Times New Roman", serif',
              fontWeight: 800,
              transform: `rotate(${-12 + Math.sin(frame / 55) * 1.2}deg)`,
              opacity: 0.82,
              mixBlendMode: "multiply",
              boxShadow: "inset 0 0 0 4px rgba(168,38,28,0.0)",
            }}
          >
            <div style={{ position: "absolute", inset: 9, borderRadius: "50%", border: "2px solid #a8261c" }} />
            <div style={{ fontSize: 24, letterSpacing: 2 }}>DOSSIER</div>
            <div style={{ fontSize: 13, letterSpacing: 4, marginTop: 2 }}>★ VERIFIED ★</div>
          </div>
        </>
      )}

      {/* ink bleed: the ink pools where it meets the edge of the press sheet */}
      {skin.edge && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            boxShadow: `inset 0 0 ${skin.edge.inset * 2.2}px ${skin.edge.inset * 0.75}px ${skin.edge.color}`,
            opacity: skin.edge.opacity,
          }}
        />
      )}

      {/* lens falloff, tinted by the stock rather than pure black */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) 46%, rgba(0,0,0,${skin.vignette}) 100%)`,
        }}
      />
    </div>
  );
};

/* =================================================================== FRAME */
/**
 * Frame — print furniture that belongs to the physical sheet, not the scene:
 * it stays fixed while the camera pushes and pans underneath.
 */
const Frame: React.FC<{ skin: Skin; frame: number }> = ({ skin, frame }) => {
  if (skin.id === "ukiyoe") {
    const drift = Math.sin(frame / 72) * 1.2;
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none" }}>
        {/* carved print border: indigo block line + vermilion keyline */}
        <div style={{ position: "absolute", inset: 16, border: "9px solid rgba(20,40,86,0.84)", boxSizing: "border-box" }} />
        <div style={{ position: "absolute", inset: 34, border: "2.5px solid rgba(184,54,44,0.78)", boxSizing: "border-box" }} />

        {/* vertical title cartouche, top-left */}
        <div
          style={{
            position: "absolute",
            left: 58,
            top: 58,
            width: 80,
            height: 310,
            border: "5px solid #16264a",
            background: "rgba(243,226,184,0.92)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: 10,
            gap: 9,
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 5,
              background: "#b8362c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#f6e7c2",
              fontFamily: '"Georgia", serif',
              fontWeight: 800,
              fontSize: 24,
              transform: `rotate(${drift}deg)`,
            }}
          >
            印
          </div>
          {[52, 40, 56, 38, 50].map((w, i) => (
            <div key={i} style={{ width: w, height: 22, borderRadius: 4, background: "#16264a", opacity: 0.88 }} />
          ))}
        </div>

        {/* corner ornaments: carved register blocks */}
        {[
          { left: 30, top: 30 },
          { right: 30, top: 30 },
          { left: 30, bottom: 30 },
          { right: 30, bottom: 30 },
        ].map((p, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 26,
              height: 26,
              background: "#b8362c",
              opacity: 0.85,
              transform: "rotate(45deg)",
              ...p,
            }}
          />
        ))}
      </div>
    );
  }

  if (skin.id === "riso") {
    const marks = [
      { left: 40, top: 40 },
      { right: 40, top: 40 },
      { left: 40, bottom: 40 },
      { right: 40, bottom: 40 },
    ];
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none" }}>
        {marks.map((p, i) => (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", width: 30, height: 3, background: "rgba(23,35,63,0.72)", ...(p.left !== undefined ? { left: p.left } : { right: p.right }), ...(p.top !== undefined ? { top: p.top + 26 } : { bottom: p.bottom + 26 }) }} />
            <div style={{ position: "absolute", width: 3, height: 30, background: "rgba(23,35,63,0.72)", ...(p.left !== undefined ? { left: p.left + 26 } : { right: p.right + 26 }), ...(p.top !== undefined ? { top: p.top } : { bottom: p.bottom }) }} />
            <div style={{ position: "absolute", width: 14, height: 14, borderRadius: "50%", border: "2.5px solid rgba(23,35,63,0.72)", ...(p.left !== undefined ? { left: p.left + 40 } : { right: p.right + 40 }), ...(p.top !== undefined ? { top: p.top + 40 } : { bottom: p.bottom + 40 }) }} />
          </React.Fragment>
        ))}
        {/* riso colour bar */}
        <div style={{ position: "absolute", right: 42, top: 42, display: "flex", gap: 0, border: "2px solid rgba(23,35,63,0.7)" }}>
          <div style={{ width: 22, height: 22, background: "#ff2f7a" }} />
          <div style={{ width: 22, height: 22, background: "#12a9bd" }} />
          <div style={{ width: 22, height: 22, background: "#1a2140" }} />
          <div style={{ width: 22, height: 22, background: "#ff2f7a", opacity: 0.5 }} />
          <div style={{ width: 22, height: 22, background: "#12a9bd", opacity: 0.5 }} />
        </div>
      </div>
    );
  }

  if (skin.id === "blueprint") {
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none" }}>
        {/* sheet border + corner registration ticks */}
        <div style={{ position: "absolute", inset: 26, border: "3.5px solid rgba(216,240,255,0.78)", boxSizing: "border-box" }} />
        <div style={{ position: "absolute", inset: 40, border: "1.5px dashed rgba(180,225,255,0.4)", boxSizing: "border-box" }} />
        {[
          { left: 26, top: 26 },
          { right: 26, top: 26 },
          { left: 26, bottom: 26 },
          { right: 26, bottom: 26 },
        ].map((p, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 44,
              height: 44,
              borderLeft: p.left !== undefined ? "7px solid rgba(216,240,255,0.9)" : undefined,
              borderRight: p.right !== undefined ? "7px solid rgba(216,240,255,0.9)" : undefined,
              borderTop: p.top !== undefined ? "7px solid rgba(216,240,255,0.9)" : undefined,
              borderBottom: p.bottom !== undefined ? "7px solid rgba(216,240,255,0.9)" : undefined,
              boxSizing: "border-box",
              ...p,
            }}
          />
        ))}
        {/* title block, top-left */}
        <div
          style={{
            position: "absolute",
            left: 44,
            top: 44,
            width: 292,
            border: "2.5px solid rgba(216,240,255,0.8)",
            background: "rgba(4,26,60,0.6)",
            color: "#e4f2ff",
            fontFamily: '"Consolas", "Courier New", monospace',
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: 1.5,
            lineHeight: 1.5,
          }}
        >
          <div style={{ padding: "6px 10px", borderBottom: "2px solid rgba(216,240,255,0.65)", background: "rgba(120,190,255,0.16)" }}>
            DWG NO. CV-01 · REV A
          </div>
          <div style={{ display: "flex" }}>
            <div style={{ padding: "5px 10px", width: "52%", borderRight: "2px solid rgba(216,240,255,0.5)", boxSizing: "border-box" }}>SCALE 1:1</div>
            <div style={{ padding: "5px 10px" }}>SHEET 1080×1920</div>
          </div>
          <div style={{ padding: "5px 10px", borderTop: "2px solid rgba(216,240,255,0.5)", opacity: 0.82 }}>PROJECT: CREATEV / 2D FILM</div>
        </div>
        {/* right-edge sheet index */}
        <div
          style={{
            position: "absolute",
            right: 40,
            top: "46%",
            transform: "rotate(90deg)",
            transformOrigin: "right center",
            fontFamily: '"Consolas", "Courier New", monospace',
            fontSize: 16,
            letterSpacing: 6,
            color: "rgba(216,240,255,0.6)",
            whiteSpace: "nowrap",
          }}
        >
          CREATEV · DRAFTING SHEET · DO NOT SCALE
        </div>
      </div>
    );
  }

  if (skin.id === "inkwash") {
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none" }}>
        {/* a hand-scored margin line, like the edge of a scroll */}
        <div style={{ position: "absolute", inset: 22, border: "1.5px solid rgba(96,78,52,0.28)", boxSizing: "border-box" }} />
      </div>
    );
  }

  if (skin.id === "newsprint") {
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none" }}>
        {/* masthead: stays fixed to the sheet while the camera moves underneath */}
        <div style={{ position: "absolute", left: 40, right: 40, top: 44, color: "#221a10" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              fontFamily: '"Georgia", "Times New Roman", serif',
              fontWeight: 700,
              fontSize: 19,
              letterSpacing: 3,
              paddingBottom: 7,
              borderBottom: "2px solid rgba(34,26,16,0.82)",
            }}
          >
            <span>VOL. I · NO. 01</span>
            <span style={{ fontSize: 31, letterSpacing: 8, fontWeight: 800 }}>THE DAILY BRIEF</span>
            <span>PRICE: FREE</span>
          </div>
          <div style={{ height: 9, background: "#221a10", marginTop: 5, opacity: 0.88 }} />
          <div style={{ height: 2, background: "#221a10", marginTop: 4, opacity: 0.88 }} />
        </div>
        {/* column rules down both edges, starting under the masthead */}
        <div style={{ position: "absolute", left: 40, top: 148, bottom: 40, width: 2, background: "rgba(34,26,16,0.4)" }} />
        <div style={{ position: "absolute", right: 40, top: 148, bottom: 40, width: 2, background: "rgba(34,26,16,0.4)" }} />
        {/* folded corner + press sheet edge */}
        <div style={{ position: "absolute", inset: 20, border: "1.5px solid rgba(40,30,18,0.34)", boxSizing: "border-box" }} />
        <div
          style={{
            position: "absolute",
            right: 20,
            bottom: 20,
            width: 0,
            height: 0,
            borderLeft: "58px solid transparent",
            borderTop: "58px solid rgba(225,212,186,0.95)",
            filter: "drop-shadow(-2px -2px 2px rgba(40,30,18,0.35))",
          }}
        />
      </div>
    );
  }

  return null;
};
