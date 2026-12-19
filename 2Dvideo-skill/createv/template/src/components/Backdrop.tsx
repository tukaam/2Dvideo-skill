import React from "react";
import { useCurrentFrame } from "remotion";
import { Palette } from "../theme";

/**
 * Backdrop — frame-driven 2D scenery. Every variant is pure SVG/div layers so
 * it renders deterministically inside Remotion (no CSS keyframes, no network).
 *
 * Layers are separated for parallax: `Backdrop` returns the sky/wall layers and
 * the caller applies its own camera transform.
 */
export const Backdrop: React.FC<{
  kind: string;
  palette: Palette;
  /** 0..1 progress through the scene, used for slow drifts */
  progress?: number;
  /** active style preset — print styles swap in a style-native ground for `paper` / `grid` */
  style?: string;
}> = ({ kind, palette, progress = 0, style }) => {
  const frame = useCurrentFrame();

  /* Blueprint is a drawing sheet, not a mood: every backdrop becomes the same
     deep-blue drafting plate so a synthwave grid or neon room never leaks in. */
  if (style === "blueprint") return <BlueprintSheet palette={palette} frame={frame} />;

  switch (kind) {
    case "city":
      return <City palette={palette} frame={frame} />;
    case "transit":
      return <Transit palette={palette} frame={frame} />;
    case "rooftop":
      return <Rooftop palette={palette} frame={frame} />;
    case "space":
      return <Space palette={palette} frame={frame} />;
    case "grid":
      return <Grid palette={palette} frame={frame} />;
    case "paper":
      return <Paper palette={palette} frame={frame} style={style} />;
    case "room":
      return <Room palette={palette} frame={frame} />;
    case "studio":
    default:
      return <Studio palette={palette} frame={frame} progress={progress} />;
  }
};

const Sky: React.FC<{ palette: Palette; angle?: number; children?: React.ReactNode }> = ({
  palette,
  angle = 160,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `linear-gradient(${angle}deg, ${palette.from} 0%, ${palette.to} 100%)`,
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------------ studio */
const Studio: React.FC<{ palette: Palette; frame: number; progress: number }> = ({
  palette,
  frame,
  progress,
}) => {
  const drift = Math.sin(frame / 70) * 2;
  return (
    <Sky palette={palette} angle={150 + drift}>
      <div
        style={{
          position: "absolute",
          inset: -120,
          background: `conic-gradient(from ${190 + drift * 2}deg at 72% 18%, ${hexA(
            palette.accent,
            0.35
          )}, transparent 26%, transparent 74%, ${hexA(palette.accent2, 0.28)})`,
          filter: "blur(36px)",
        }}
      />
      {/* soft floor band */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "32%",
          background: `linear-gradient(180deg, transparent, ${hexA("#000000", 0.28)})`,
        }}
      />
      {[0, 1, 2, 3, 4].map((i) => {
        const s = 140 + i * 60;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${8 + i * 19}%`,
              top: `${12 + (i % 3) * 24 + Math.sin(frame / 42 + i) * 3}%`,
              width: s,
              height: s,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${hexA("#ffffff", 0.8)} 0%, transparent 68%)`,
              opacity: 0.14,
              filter: "blur(8px)",
              transform: `scale(${1 + Math.sin(frame / 50 + i) * 0.06})`,
            }}
          />
        );
      })}
      {/* vignette ellipse that breathes with the scene */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at 50% 58%, transparent 42%, ${hexA("#000000", 0.34)})`,
          opacity: 0.6 + progress * 0.2,
        }}
      />
    </Sky>
  );
};

/* -------------------------------------------------------------------- room */
const Room: React.FC<{ palette: Palette; frame: number }> = ({ palette, frame }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: `linear-gradient(180deg, ${palette.from} 0%, ${palette.to} 100%)` }}>
    {/* wall wash + texture */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(160deg, ${hexA("#ffffff", 0.16)}, transparent 42%, ${hexA("#000000", 0.28)})`,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 46px)",
        opacity: 0.5,
      }}
    />

    {/* window */}
    <div
      style={{
        position: "absolute",
        left: "7%",
        top: "9%",
        width: "34%",
        height: "26%",
        borderRadius: 14,
        background: `linear-gradient(180deg, ${hexA("#87ceeb", 0.95)} 0%, ${hexA("#ffe6a7", 0.95)} 100%)`,
        border: "12px solid rgba(255,255,255,0.42)",
        boxShadow: `0 0 80px ${hexA(palette.accent, 0.55)}, inset 0 0 40px rgba(255,255,255,0.5)`,
        overflow: "hidden",
      }}
    >
      {/* skyline silhouette seen through the glass */}
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            bottom: 0,
            left: `${i * 21}%`,
            width: "18%",
            height: `${30 + (i % 3) * 18}%`,
            background: hexA("#1f2937", 0.45),
            borderRadius: "3px 3px 0 0",
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `repeating-linear-gradient(90deg, transparent 0 26px, ${hexA("#ffffff", 0.14)} 26px 30px)`,
          transform: `translateX(${(frame * 0.3) % 30}px)`,
        }}
      />
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 8, background: "rgba(255,255,255,0.34)" }} />
      <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 8, background: "rgba(255,255,255,0.34)" }} />
    </div>

    {/* light spill from the window onto the wall/floor */}
    <div
      style={{
        position: "absolute",
        left: "4%",
        top: "30%",
        width: "70%",
        height: "46%",
        background: `linear-gradient(120deg, ${hexA("#fff6d5", 0.35)}, transparent 62%)`,
        filter: "blur(26px)",
        opacity: 0.8 + Math.sin(frame / 40) * 0.05,
      }}
    />

    {/* floating shelf with books + a plant */}
    <div style={{ position: "absolute", right: "5%", top: "12%", width: "36%", height: 14, background: hexA("#3b2a20", 0.65), borderRadius: 6 }} />
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          right: `${8 + i * 8}%`,
          top: `${12 - 4.4 - (i % 2) * 1.4}%`,
          width: 18,
          height: 56 + (i % 2) * 22,
          borderRadius: 3,
          background: [palette.accent, palette.accent2, "#f8fafc", "#fca5a5"][i % 4],
          opacity: 0.92,
        }}
      />
    ))}
    <div style={{ position: "absolute", right: "6%", top: "4%", width: 46, height: 46, borderRadius: "50%", background: hexA("#22c55e", 0.75) }}>
      {[0, 1, 2].map((i) => (
        <div
          key={`leaf${i}`}
          style={{
            position: "absolute",
            left: -10 + i * 14,
            top: -16,
            width: 22,
            height: 30,
            borderRadius: "50% 50% 50% 0",
            background: hexA("#16a34a", 0.9),
            transform: `rotate(${-28 + i * 28}deg)`,
          }}
        />
      ))}
    </div>

    {/* desk */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: "30%",
        background: `linear-gradient(180deg, ${hexA("#8a6144", 0.74)} 0%, ${hexA("#4a3020", 0.94)} 34%, ${hexA("#241610", 0.99)} 100%)`,
        boxShadow: "inset 0 10px 34px rgba(0,0,0,0.55)",
      }}
    />
    {/* the band above is the floor the cast stands on — desk props used to be
        pinned to it and read as objects lying at their feet, so the room is
        dressed with wall decor instead: warmer, and never in the way */}

    {/* warm lamp glow */}
    <div
      style={{
        position: "absolute",
        right: "14%",
        bottom: "24%",
        width: 420,
        height: 420,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${hexA(palette.accent, 0.4)} 0%, transparent 62%)`,
        opacity: 0.8 + Math.sin(frame / 26) * 0.05,
      }}
    />
    {/* vignette */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 55%, transparent 40%, rgba(0,0,0,0.45))",
      }}
    />
  </div>
);

/* -------------------------------------------------------------------- city */
const City: React.FC<{ palette: Palette; frame: number }> = ({ palette, frame }) => {
  const buildings = [
    { x: 2, w: 18, h: 46 }, { x: 20, w: 14, h: 62 }, { x: 34, w: 12, h: 38 },
    { x: 46, w: 20, h: 74 }, { x: 66, w: 12, h: 50 }, { x: 78, w: 20, h: 66 },
  ];
  return (
    <Sky palette={palette} angle={190}>
      {/* moon */}
      <div
        style={{
          position: "absolute",
          right: "14%",
          top: "9%",
          width: 190,
          height: 190,
          borderRadius: "50%",
          background: `radial-gradient(circle at 36% 34%, #ffffff, ${palette.accent} 70%, transparent 72%)`,
          boxShadow: `0 0 120px ${hexA(palette.accent, 0.65)}`,
          opacity: 0.95,
        }}
      />
      {/* far skyline (parallax slow) */}
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${Math.sin(frame / 90) * 6}px)` }}>
        {buildings.map((b, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${b.x}%`,
              bottom: 0,
              width: `${b.w}%`,
              height: `${b.h}%`,
              background: hexA("#05070f", 0.78),
              borderRadius: "6px 6px 0 0",
              boxShadow: `0 0 40px ${hexA(palette.accent2, 0.25)}`,
            }}
          >
            {Array.from({ length: Math.floor(b.h / 8) }).map((_, r) =>
              Array.from({ length: 3 }).map((__, c) => {
                const lit = ((i * 7 + r * 3 + c * 5) % 4) !== 0;
                const flick = Math.sin(frame / 20 + i + r + c) > 0.82;
                return (
                  <div
                    key={`${r}-${c}`}
                    style={{
                      position: "absolute",
                      left: `${18 + c * 28}%`,
                      top: `${8 + r * 9}%`,
                      width: "12%",
                      height: "5%",
                      background: lit ? (flick ? "#fff8c9" : hexA(palette.accent, 0.85)) : "transparent",
                      opacity: lit ? 0.85 : 0,
                    }}
                  />
                );
              })
            )}
          </div>
        ))}
      </div>
      {/* street haze */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "26%",
          background: `linear-gradient(180deg, transparent, ${hexA(palette.accent2, 0.55)})`,
          filter: "blur(6px)",
        }}
      />
    </Sky>
  );
};

/* ----------------------------------------------------------------- transit */
const Transit: React.FC<{ palette: Palette; frame: number }> = ({ palette, frame }) => {
  const shift = (frame * 22) % 320;
  return (
    <Sky palette={palette} angle={200}>
      {/* window band */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "16%",
          height: "46%",
          overflow: "hidden",
          background: `linear-gradient(180deg, ${hexA("#0b1120", 0.95)}, ${hexA("#1e293b", 0.95)})`,
          borderTop: "14px solid rgba(255,255,255,0.12)",
          borderBottom: "22px solid rgba(255,255,255,0.12)",
        }}
      >
        {/* tunnel lights streaking past */}
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: `${18 + i * 20}%`,
              left: `${(shift + i * 90) % 140 - 20}%`,
              width: 220,
              height: 12,
              borderRadius: 6,
              background: hexA(palette.accent, 0.7),
              filter: "blur(3px)",
              transform: "rotate(-6deg)",
            }}
          />
        ))}
        {/* station lights */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={`s${i}`}
            style={{
              position: "absolute",
              bottom: "8%",
              left: `${(shift * 1.6 + i * 60) % 130 - 15}%`,
              width: 46,
              height: 46,
              borderRadius: "50%",
              background: hexA("#ffffff", 0.22),
              filter: "blur(8px)",
            }}
          />
        ))}
      </div>
      {/* handrail */}
      <div
        style={{
          position: "absolute",
          left: "4%",
          right: "4%",
          top: "10%",
          height: 14,
          borderRadius: 8,
          background: "linear-gradient(180deg, rgba(255,255,255,0.7), rgba(148,163,184,0.5))",
        }}
      />
      {/* seats */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "30%",
          background: `linear-gradient(180deg, ${hexA(palette.accent2, 0.55)}, ${hexA("#0b1120", 0.96)})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "6%",
          width: 6,
          top: "4%",
          background: "rgba(255,255,255,0.18)",
        }}
      />
    </Sky>
  );
};

/* ----------------------------------------------------------------- rooftop */
const Rooftop: React.FC<{ palette: Palette; frame: number }> = ({ palette, frame }) => (
  <Sky palette={palette} angle={200}>
    {/* sun/moon */}
    <div
      style={{
        position: "absolute",
        left: "62%",
        top: "14%",
        width: 230,
        height: 230,
        borderRadius: "50%",
        background: `radial-gradient(circle, #fff 0%, ${palette.accent} 60%, transparent 70%)`,
        opacity: 0.9,
        boxShadow: `0 0 140px ${hexA(palette.accent, 0.55)}`,
      }}
    />
    {/* clouds */}
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          top: `${14 + i * 13}%`,
          left: `${(frame * 0.25 + i * 55) % 130 - 30}%`,
          width: 320,
          height: 70,
          borderRadius: 40,
          background: hexA("#ffffff", 0.18),
          filter: "blur(12px)",
        }}
      />
    ))}
    {/* railing along the roof edge (the cast stands behind it) */}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: "26%", height: 10, background: hexA("#111827", 0.9) }} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: `${6 + i * 12}%`,
          bottom: "26%",
          width: 7,
          height: 72,
          background: hexA("#111827", 0.75),
        }}
      />
    ))}
    {/* rooftop floor: the top stop takes the scene accent so the roof meets the
        sky in the same light instead of cutting across it as a grey bar */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: "26%",
        background: `linear-gradient(180deg, ${hexA(palette.accent, 0.42)} 0%, ${hexA("#0b1120", 0.94)} 46%, ${hexA("#080c16", 0.99)} 100%)`,
      }}
    />
    {/* drifting birds */}
    {[0, 1, 2].map((i) => (
      <div
        key={`b${i}`}
        style={{
          position: "absolute",
          top: `${18 + i * 6}%`,
          left: `${(frame * 0.8 + i * 40) % 120}%`,
          width: 18,
          height: 2,
          background: "rgba(255,255,255,0.55)",
          transform: `rotate(${Math.sin(frame / 8 + i) * 10}deg)`,
        }}
      />
    ))}
  </Sky>
);

/* ------------------------------------------------------------------- space */
const Space: React.FC<{ palette: Palette; frame: number }> = ({ palette, frame }) => (
  <Sky palette={palette} angle={210}>
    {Array.from({ length: 70 }).map((_, i) => {
      const x = (i * 137) % 100;
      const y = (i * 53) % 100;
      const tw = 0.45 + Math.abs(Math.sin(frame / 22 + i)) * 0.55;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${x}%`,
            top: `${y}%`,
            width: i % 7 === 0 ? 4 : 2,
            height: i % 7 === 0 ? 4 : 2,
            borderRadius: "50%",
            background: "#fff",
            opacity: tw * 0.9,
          }}
        />
      );
    })}
    <div
      style={{
        position: "absolute",
        left: "8%",
        bottom: "12%",
        width: 380,
        height: 380,
        borderRadius: "50%",
        background: `radial-gradient(circle at 34% 30%, ${hexA(palette.accent, 0.95)}, ${hexA(palette.accent2, 0.9)} 62%, ${hexA("#000000", 0.9)})`,
        boxShadow: `0 0 120px ${hexA(palette.accent, 0.45)}`,
      }}
    />
    {[0, 1].map((r) => (
      <div
        key={r}
        style={{
          position: "absolute",
          left: `${8 - 6 - r * 5}%`,
          bottom: `${12 - 6 - r * 5}%`,
          width: 380 + 120 + r * 100,
          height: 150 + r * 60,
          borderRadius: "50%",
          border: `3px solid ${hexA(palette.accent, 0.4 - r * 0.12)}`,
          transform: `rotate(${-14 + Math.sin(frame / 60 + r) * 3}deg)`,
        }}
      />
    ))}
  </Sky>
);

/* -------------------------------------------------------------------- grid */
const Grid: React.FC<{ palette: Palette; frame: number }> = ({ palette, frame }) => (
  <Sky palette={palette} angle={180}>
    {/* synthwave sun disc with scanline stripes */}
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "11%",
        width: 340,
        height: 340,
        marginLeft: -170,
        borderRadius: "50%",
        background: `radial-gradient(circle at 50% 40%, ${palette.accent} 0%, ${palette.accent2} 62%, ${hexA(palette.accent2, 0.4)} 100%)`,
        boxShadow: `0 0 90px ${hexA(palette.accent, 0.7)}`,
        overflow: "hidden",
        opacity: 0.92,
      }}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${52 + i * 9}%`,
            height: 6 + i * 2,
            background: palette.from,
            opacity: 0.55 - i * 0.08,
            transform: `translateY(${Math.sin(frame / 30 + i) * 1.5}px)`,
          }}
        />
      ))}
    </div>
    {/* horizon glow */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "46%",
        height: 8,
        background: `linear-gradient(90deg, transparent, ${palette.accent}, transparent)`,
        opacity: 0.7,
        filter: "blur(2px)",
      }}
    />
    {/* perspective floor */}
    <div
      style={{
        position: "absolute",
        left: "-50%",
        right: "-50%",
        bottom: 0,
        height: "48%",
        background: `linear-gradient(180deg, transparent, ${hexA("#000000", 0.85)})`,
        perspective: 600,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "-60% -10% -10% -10%",
          background: `repeating-linear-gradient(90deg, ${hexA(palette.accent, 0.5)} 0 2px, transparent 2px 70px)`,
          transform: "rotateX(62deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: "-60% -10% -10% -10%",
          background: `repeating-linear-gradient(0deg, ${hexA(palette.accent2, 0.55)} 0 2px, transparent 2px 70px)`,
          transform: `rotateX(62deg) translateY(${(frame * 2) % 70}px)`,
        }}
      />
    </div>
  </Sky>
);

/* ----------------------------------------------------------- blueprint sheet */
/** Deep-blue drafting plate. The grid, wireframes, dimensions and sheet frame
 *  are drawn on top by StyleLayer, so this only supplies the paper-blue ground. */
const BlueprintSheet: React.FC<{ palette: Palette; frame: number }> = ({ palette, frame }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      background: "linear-gradient(180deg, #052a60 0%, #0b4692 46%, #062b5f 100%)",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(ellipse at 50% 34%, ${hexA(palette.accent, 0.34)} 0%, ${hexA(palette.accent2, 0.16)} 40%, transparent 68%)`,
      }}
    />
    <svg
      viewBox="0 0 1080 1920"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <g stroke="#c4e4ff" fill="none" opacity="0.16" strokeWidth="3">
        <circle cx="540" cy="880" r="440" strokeDasharray="20 18" transform={`rotate(${frame * 0.1} 540 880)`} />
        <circle cx="540" cy="880" r="340" />
        <circle cx="540" cy="880" r="128" strokeDasharray="8 10" transform={`rotate(${-frame * 0.22} 540 880)`} />
        <path d="M80 880 H1000 M540 420 V1340" strokeDasharray="14 14" />
        <path d="M228 568 L852 1192 M852 568 L228 1192" opacity="0.4" />
      </g>
      <g fill="#cfe8ff" opacity="0.35">
        <circle cx="540" cy="880" r="10" />
        <circle cx="100" cy="880" r="7" />
        <circle cx="980" cy="880" r="7" />
        <circle cx="540" cy="440" r="7" />
        <circle cx="540" cy="1320" r="7" />
      </g>
    </svg>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 48%, transparent 40%, rgba(2,14,36,0.55) 100%)",
      }}
    />
  </div>
);

/* ------------------------------------------------------------------- paper */
const Paper: React.FC<{ palette: Palette; frame: number; style?: string }> = ({ palette, frame, style }) => {
  /* Print styles use a clean stock ground: StyleLayer prints the motif on top,
     and notebook rules/doodles would fight a woodblock or riso sheet. */
  if (style && style !== "anime") return <Sky palette={palette} angle={180} />;
  return (
  <div style={{ position: "absolute", inset: 0, background: "#f7f1e3", overflow: "hidden" }}>
    {/* ruled lines */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "repeating-linear-gradient(0deg, transparent 0 58px, rgba(60,60,90,0.14) 58px 60px)",
        transform: `translateY(${Math.sin(frame / 80) * 4}px)`,
      }}
    />
    {/* margin */}
    <div style={{ position: "absolute", left: "12%", top: 0, bottom: 0, width: 3, background: "rgba(220,80,80,0.35)" }} />
    {/* doodles */}
    {[
      { l: 66, t: 18, s: 120 },
      { l: 18, t: 62, s: 90 },
      { l: 74, t: 70, s: 140 },
    ].map((d, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: `${d.l}%`,
          top: `${d.t}%`,
          width: d.s,
          height: d.s,
          borderRadius: "50%",
          border: `6px dashed ${hexA(palette.accent, 0.5)}`,
          transform: `rotate(${frame / 4 + i * 30}deg)`,
          opacity: 0.55,
        }}
      />
    ))}
  </div>
  );
};

/* ------------------------------------------------------------------ utils */
function hexA(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
