import React from "react";
import { useCurrentFrame } from "remotion";
import type { Palette } from "../theme";
import { clamp01, easeOutBack, easeOutCubic, rnd } from "../motion/timing";

/**
 * KineticScene — the character-free beat.
 *
 * Not every shot needs Aryan or Meera. A chart, a countdown or a stamp can carry
 * a beat better on its own, and it gives the video a change of texture so the
 * cast's return feels like an entrance.
 *
 * So these frames are built like motion-design frames, not like a stage with
 * nobody on it: a slamming headline, a graphic that builds on the hit, expanding
 * rings, a hard wipe and a progress bar. Everything is frame-driven, so a render
 * is deterministic and a still is reproducible.
 */

type Theme = Palette;

const FONT = '"Arial Black", "Arial Bold", Arial, Helvetica, sans-serif';

const HEAD: Record<string, string> = {
  hook: "STOP",
  hard: "THE OLD WAY",
  cost: "THE COST",
  pause: "WAIT",
  shift: "THE SWITCH",
  win: "IT WORKS",
  proof: "THE PROOF",
  scale: "AT SCALE",
  count: "SECONDS LEFT",
  loop: "AGAIN",
  demo: "THE STEPS",
  ask: "YOUR TURN",
};

export const KineticScene: React.FC<{
  role: string;
  theme: Theme;
  progress: number;
  energy?: number;
  caption?: string;
}> = ({ role, theme, progress, energy = 1.2 }) => {
  const frame = useCurrentFrame();
  const p = clamp01(progress);
  const e = Math.max(0.7, energy);
  const ink = theme.dark ? "#ffffff" : "#141428";
  /* the stamp is the headline on the truth beat, so it gets no second title */
  const head = role === "truth" ? "" : HEAD[role] ?? "THE POINT";

  /* headline slams in over ~9 frames, then a slow drift keeps it alive */
  const inT = clamp01(p * e / 0.14);
  const slam = easeOutBack(inT, 2.4);
  const drift = Math.sin(frame / 24) * 5;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 6,
        overflow: "hidden",
        fontFamily: FONT,
        pointerEvents: "none",
      }}
    >
      {/* ── expanding rings, anchored on the hit ────────────────────────── */}
      {[0, 1, 2].map((i) => {
        const start = i * 0.28;
        const t = clamp01((p - start) / 0.55);
        const r = 210 + easeOutCubic(t) * 760;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "50%",
              top: "47%",
              width: r,
              height: r,
              marginLeft: -r / 2,
              marginTop: -r / 2,
              borderRadius: "50%",
              border: `${Math.max(2, 16 * (1 - t))}px solid ${theme.accent}`,
              opacity: 0.42 * (1 - t),
            }}
          />
        );
      })}

      {/* ── diagonal wipe that reveals the beat ─────────────────────────── */}
      <div
        style={{
          position: "absolute",
          inset: -260,
          background: `linear-gradient(115deg, ${theme.accent}00 34%, ${theme.highlight}55 50%, ${theme.accent}00 66%)`,
          transform: `translateX(${(1 - easeOutCubic(clamp01((p * e) / 0.26))) * 1600 - 1600}px)`,
        }}
      />

      {/* ── headline ────────────────────────────────────────────────────── */}
      {head ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "8.5%",
            textAlign: "center",
            fontWeight: 900,
            fontSize: 104,
            lineHeight: 0.95,
            letterSpacing: -1,
            color: ink,
            textShadow: `0 12px 34px rgba(0,0,0,0.34), 0 0 52px ${theme.highlight}55`,
            transform: `translateY(${drift}px) scale(${0.74 + slam * 0.26})`,
            opacity: Math.min(1, inT * 2),
          }}
        >
          {head}
        </div>
      ) : null}

      {/* underline: grows out of the headline, never a static rule. The truth
          beat has no headline — its "MYTH" stamp is the title — so no orphan bar. */}
      {head ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "20%",
            width: `${easeOutCubic(clamp01((p * e) / 0.3)) * 62}%`,
            height: 11,
            marginLeft: "-31%",
            borderRadius: 8,
            background: `linear-gradient(90deg, ${theme.accent}, ${theme.highlight})`,
            boxShadow: `0 0 30px ${theme.accent}aa`,
          }}
        />
      ) : null}

      {/* ── the role's own graphic ──────────────────────────────────────── */}
      <div style={{ position: "absolute", left: 0, right: 0, top: head ? "30%" : "13%", bottom: "30%" }}>
        {graphic(role, theme, p, e, ink)}
      </div>

      {/* ── chapter progress: a hairline at the top edge, so it can never sit
             under the caption or fight the headline ────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: "10%",
          right: "10%",
          top: "3.6%",
          height: 4,
          borderRadius: 3,
          background: theme.dark ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.12)",
        }}
      >
        <div
          style={{
            width: `${p * 100}%`,
            height: "100%",
            borderRadius: 4,
            background: theme.highlight,
            boxShadow: `0 0 18px ${theme.highlight}`,
          }}
        />
      </div>

      {/* ── floating specks for depth ───────────────────────────────────── */}
      {Array.from({ length: 16 }).map((_, i) => {
        const t = ((frame / 3 + i * 13) % 100) / 100;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${rnd(i) * 100}%`,
              bottom: `${t * 100}%`,
              width: 6 + rnd(i + 3) * 9,
              height: 6 + rnd(i + 3) * 9,
              borderRadius: "50%",
              background: i % 3 ? theme.highlight : theme.accent,
              opacity: 0.32 * (1 - t),
            }}
          />
        );
      })}
    </div>
  );
};

function graphic(role: string, theme: Theme, p: number, e: number, ink: string): React.ReactNode {
  /* ------------------------------------------------------------- truth */
  if (role === "truth") {
    const t = clamp01((p - 0.08) / (0.2 / e));
    /* A stamp is ink: keep it a hot red on light beats and a hot coral on dark
       ones, so it punches instead of blending into the palette. */
    const stamp = theme.dark ? "#ff8a5b" : "#d93f28";
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.35;
          const len = (110 + rnd(i) * 200) * t;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: len,
                height: 5,
                background: theme.highlight,
                opacity: 0.55 * t,
                transform: `rotate(${a}rad) translateX(50px)`,
                transformOrigin: "0 50%",
              }}
            />
          );
        })}
        <div
          style={{
            position: "relative",
            padding: "22px 54px",
            border: `14px solid ${stamp}`,
            borderRadius: 22,
            background: "transparent",
            fontSize: 168,
            fontWeight: 900,
            letterSpacing: 8,
            color: stamp,
            textShadow: "0 12px 34px rgba(0,0,0,0.32)",
            transform: `rotate(-11deg) scale(${t < 0.01 ? 2.8 : 0.84 + easeOutBack(t, 2.6) * 0.16})`,
            opacity: Math.min(1, t * 1.5),
          }}
        >
          MYTH
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------- count */
  if (role === "count") {
    const step = Math.floor(p * 4);
    const n = Math.max(0, 4 - step);
    const tick = clamp01((p * 4) % 1);
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            fontSize: n > 0 ? 460 : 260,
            fontWeight: 900,
            color: theme.highlight,
            lineHeight: 1,
            textShadow: `0 0 90px ${theme.accent}bb, 0 18px 40px rgba(0,0,0,0.45)`,
            transform: `scale(${1 + (1 - tick) * 0.16 * e}) rotate(${(1 - tick) * 3}deg)`,
          }}
        >
          {n > 0 ? n : "GO!"}
        </div>
        {/* three sub-beat bars, so the countdown is legible even on a pause */}
        <div
          style={{
            position: "absolute",
            bottom: "4%",
            left: "24%",
            right: "24%",
            display: "flex",
            gap: 18,
            justifyContent: "center",
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 12,
                borderRadius: 6,
                background: i < step ? theme.highlight : theme.dark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.16)",
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------- proof / cost */
  if (role === "proof" || role === "cost") {
    const bars = [0.34, 0.62, 1];
    const labels = role === "cost" ? ["DAY 1", "DAY 30", "DAY 90"] : ["1x", "4x", "9x"];
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 52 }}>
        {bars.map((h, i) => {
          const grow = clamp01((p - 0.1 - i * 0.06) / (0.26 / e));
          const hh = 30 + easeOutBack(grow, 1.7) * h * 520;
          return (
            <div key={i} style={{ position: "relative", width: 150, height: 560, display: "flex", alignItems: "flex-end" }}>
              <div
                style={{
                  width: "100%",
                  height: Math.max(0, hh),
                  borderRadius: "20px 20px 6px 6px",
                  background: `linear-gradient(180deg, ${theme.highlight}, ${theme.accent})`,
                  border: `4px solid ${theme.dark ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.8)"}`,
                  boxShadow: "0 20px 46px rgba(0,0,0,0.3)",
                  opacity: 0.6 + Math.min(1, grow * 3) * 0.4,
                  transform: `rotate(${(1 - grow) * (i % 2 ? 2 : -2)}deg)`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: Math.max(0, hh) + 16,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  fontSize: 42,
                  fontWeight: 900,
                  letterSpacing: 1,
                  color: ink,
                  opacity: grow,
                  transform: `translateY(${(1 - grow) * 20}px)`,
                }}
              >
                {labels[i]}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  /* ------------------------------------------------------------- demo */
  if (role === "demo" || role === "shift" || role === "scale") {
    const steps = role === "shift" ? ["STOP", "PICK ONE", "SHIP IT"] : ["LOOK", "PICK ONE", "SHIP IT"];
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", gap: 30, justifyContent: "center", padding: "0 78px" }}>
        {steps.map((s, i) => {
          const t = clamp01((p - 0.1 - i * 0.1) / (0.2 / e));
          return (
            <div
              key={s}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26,
                padding: "24px 32px",
                borderRadius: 26,
                background: theme.dark ? "rgba(255,255,255,0.13)" : "rgba(255,255,255,0.78)",
                border: `5px solid ${i === 1 ? theme.highlight : theme.accent}`,
                boxShadow: "0 18px 44px rgba(0,0,0,0.22)",
                transform: `translateX(${(1 - easeOutCubic(t)) * 460}px) rotate(${(1 - t) * 4}deg)`,
                opacity: t,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  flex: "0 0 auto",
                  background: theme.accent,
                  color: "#fff",
                  fontSize: 34,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {i + 1}
              </div>
              <div style={{ fontSize: 46, fontWeight: 900, letterSpacing: 1, color: ink }}>{s}</div>
            </div>
          );
        })}
      </div>
    );
  }

  /* ------------------------------------------------------- default beat */
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {[0, 1, 2, 3].map((i) => {
        const t = clamp01((p - i * 0.06) / 0.3);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 250 + i * 74,
              height: 250 + i * 74,
              borderRadius: 44,
              border: `6px solid ${i % 2 ? theme.accent : theme.highlight}`,
              transform: `rotate(${45 + i * 12 + p * (40 + i * 20)}deg) scale(${0.8 + t * 0.2})`,
              opacity: 0.2 + t * 0.28,
            }}
          />
        );
      })}
    </div>
  );
}

export default KineticScene;
