import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES, getSceneFrameRange, isLoopZone } from "../scenesConfig";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { ChaiActor } from "../components/ChaiActor";
import { Meera } from "../components/Meera";
import { KineticCaption } from "../components/KineticCaption";
import { SpeedLines, VignetteGlow, FilmGrain } from "../components/Vfx";

export interface SceneProps {
  sceneId: string;
}

export const Scene: React.FC<SceneProps> = ({ sceneId }) => {
  const frame = useCurrentFrame();
  const entry = SCENES.find((s) => s.id === sceneId);
  if (!entry) return null;

  const [start, end] = getSceneFrameRange(entry);
  const duration = end - start;
  const progress = Math.min(1, Math.max(0, (frame - start) / Math.max(duration, 1)));

  const bg = getSceneBackground(entry.id);

  // Scene choreography: which characters + expressions + positions
  const cast = getCast(entry.id, progress);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
      <AnimatedBackground
        color1={bg[0]}
        color2={bg[1]}
        speedLines={["Scene01", "Scene03", "Scene09"].includes(entry.id)}
      />

      <SceneDecor sceneId={entry.id} progress={progress} />

      {["Scene01", "Scene03", "Scene09"].includes(entry.id) && (
        <SpeedLines intensity={0.22} color="rgba(255,255,255,0.85)" count={14} />
      )}

      <VignetteGlow strength={0.32} />

      {/* Characters */}
      {cast.meera && (
        <Meera
          expression={cast.meeraExpression}
          x={cast.meeraX}
          y={cast.meeraY}
          size={cast.meeraSize}
          flip={cast.meeraFlip}
        />
      )}
      {cast.aryan && (
        <ChaiActor
          expression={cast.aryanExpression}
          x={cast.aryanX}
          y={cast.aryanY}
          size={cast.aryanSize}
          withCup={cast.aryanCup}
        />
      )}

      {/* Bilingual kinetic captions */}
      <KineticCaption
        textEn={entry.voEn}
        textHi={entry.voHi}
        speaker={entry.speaker}
        startFrame={start}
        duration={duration}
        highlightWords={["100", "5", "hours", "hrs", "100x", "energy", "template", "templates", "chai", "AI", "win", "wins"]}
      />

      <FilmGrain opacity={0.06} />

      {/* Scene label badge */}
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 40,
          padding: "12px 26px",
          background: "rgba(0,0,0,0.38)",
          border: "1px solid rgba(255,255,255,0.22)",
          borderRadius: 34,
          color: "#fff",
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: 1,
          fontFamily: "Arial, sans-serif",
          zIndex: 120,
        }}
      >
        {entry.id} — {entry.name}
      </div>

      {/* Brand tag bottom-left */}
      <div
        style={{
          position: "absolute",
          bottom: 90,
          left: 40,
          color: "rgba(255,255,255,0.85)",
          fontSize: 22,
          fontWeight: 700,
          fontFamily: "Arial, sans-serif",
          zIndex: 120,
          letterSpacing: 0.5,
        }}
      >
        THE ARYAN &amp; MEERA SHOW · ENGLISH SUBTITLES
      </div>
    </div>
  );
};

/** Character choreography per scene. */
function getCast(sceneId: string, progress: number) {
  type ExprA = "calm" | "smirk" | "glint" | "sip" | "chibi";
  type ExprM = "panic" | "focused" | "surprised" | "happy" | "calm";

  // defaults
  let meera = false, aryan = false;
  let meeraExpression: ExprM = "calm";
  let aryanExpression: ExprA = "calm";
  let meeraX = 0.33, meeraY = 0.55, meeraSize = 470, meeraFlip = false;
  let aryanX = 0.67, aryanY = 0.55, aryanSize = 500, aryanCup = true;

  switch (sceneId) {
    case "Scene01":
      meera = true; aryan = true;
      meeraExpression = "panic"; aryanExpression = "smirk";
      meeraX = 0.32; aryanX = 0.7;
      break;
    case "Scene02":
      meera = true;
      meeraExpression = progress < 0.6 ? "focused" : "surprised";
      meeraX = 0.5; meeraSize = 520;
      break;
    case "Scene03":
      meera = true;
      meeraExpression = "panic";
      meeraX = 0.5; meeraSize = 420;
      break;
    case "Scene04":
      aryan = true; meera = true;
      aryanExpression = "smirk"; meeraExpression = "surprised";
      aryanX = 0.62; meeraX = 0.26; meeraSize = 440;
      break;
    case "Scene05":
      aryan = true; meera = true;
      aryanExpression = "glint"; meeraExpression = "happy";
      aryanX = 0.6; meeraX = 0.26; meeraSize = 440;
      break;
    case "Scene06":
      meera = true;
      meeraExpression = progress < 0.5 ? "surprised" : "happy";
      meeraX = 0.5; meeraSize = 520;
      break;
    case "Scene07":
      aryan = true;
      aryanExpression = "calm";
      aryanX = 0.5; aryanSize = 470;
      break;
    case "Scene08":
      aryan = true;
      aryanExpression = "calm";
      aryanX = 0.78; aryanY = 0.78; aryanSize = 360;
      break;
    case "Scene09":
      aryan = true;
      aryanExpression = progress < 0.5 ? "glint" : "sip";
      aryanX = 0.5; aryanSize = 520;
      break;
    case "Scene10":
      aryan = true; meera = true;
      aryanExpression = "chibi"; meeraExpression = "happy";
      aryanX = 0.62; meeraX = 0.3; aryanSize = 460; meeraSize = 440;
      break;
  }
  return {
    meera, aryan, meeraExpression, aryanExpression,
    meeraX, meeraY, meeraSize, meeraFlip, aryanX, aryanY, aryanSize, aryanCup,
  };
}

function getSceneBackground(sceneId: string): [string, string] {
  const map: Record<string, [string, string]> = {
    Scene01: ["#ff9a9e", "#fecfef"],
    Scene02: ["#a1c4fd", "#c2e9fb"],
    Scene03: ["#ff758c", "#ff7eb3"],
    Scene04: ["#a8edea", "#fed6e3"],
    Scene05: ["#d4fc79", "#96e6a1"],
    Scene06: ["#fbc2eb", "#a6c1ee"],
    Scene07: ["#ffecd2", "#fcb69f"],
    Scene08: ["#a8e6cf", "#7fcdbb"],
    Scene09: ["#ffe259", "#ffa751"],
    Scene10: ["#ff9a9e", "#fecfef"],
  };
  return map[sceneId] ?? ["#ff9a9e", "#fecfef"];
}

/** Scene-specific visual metaphors. */
const SceneDecor: React.FC<{ sceneId: string; progress: number }> = ({ sceneId, progress }) => {
  const frame = useCurrentFrame();

  if (sceneId === "Scene03") {
    // 100 people grid
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 6, opacity: 0.75 }}>
        {Array.from({ length: 100 }).map((_, i) => {
          const col = i % 10;
          const row = Math.floor(i / 10);
          const appear = Math.min(1, Math.max(0, (frame - i * 2) / 12));
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${7 + col * 9.2}%`,
                top: `${13 + row * 7.4}%`,
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: i % 3 === 0 ? "#ff6b6b" : i % 3 === 1 ? "#4d96ff" : "#6bc777",
                opacity: appear,
                transform: `scale(${0.6 + appear * 0.4})`,
              }}
            />
          );
        })}
      </div>
    );
  }

  if (sceneId === "Scene08") {
    // planet + orbit rings
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 6,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: "radial-gradient(circle at 35% 35%, #bff5e6, #2c7a7b)",
            boxShadow: "0 0 90px rgba(127,205,187,0.7)",
            position: "relative",
            transform: `rotate(${frame * 0.3}deg)`,
          }}
        >
          {[0, 1, 2].map((ring) => {
            const d = 340 + ring * 70;
            return (
              <div
                key={ring}
                style={{
                  position: "absolute",
                  width: d,
                  height: d,
                  left: (300 - d) / 2,
                  top: (300 - d) / 2,
                  border: `3px solid rgba(0,230,201,${0.55 - ring * 0.13})`,
                  borderRadius: "50%",
                  transform: `rotate(${frame * (0.5 + ring * 0.2)}deg) scaleY(0.4)`,
                }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (sceneId === "Scene04" || sceneId === "Scene10") {
    // rising chai steam puffs
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 7, pointerEvents: "none" }}>
        {[0, 1, 2, 3].map((i) => {
          const t = ((frame / 3 + i * 25) % 60) / 60;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${58 + i * 4 + Math.sin(frame / 25 + i) * 3}%`,
                bottom: `${28 + t * 35}%`,
                width: 34 + i * 6,
                height: 34 + i * 6,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.28)",
                filter: "blur(10px)",
                opacity: (1 - t) * 0.6,
              }}
            />
          );
        })}
      </div>
    );
  }

  if (sceneId === "Scene07") {
    // split screen divider + labels
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 6 }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 5, background: "rgba(255,255,255,0.5)" }} />
        <div style={{ position: "absolute", top: "22%", left: "0%", width: "50%", textAlign: "center", color: "#2c7a7b", fontWeight: 900, fontSize: 40, fontFamily: "Arial" }}>
          SMART ✓
        </div>
        <div style={{ position: "absolute", top: "22%", left: "50%", width: "50%", textAlign: "center", color: "#c0392b", fontWeight: 900, fontSize: 40, fontFamily: "Arial", textDecoration: "line-through" }}>
          MANUAL ✗
        </div>
      </div>
    );
  }

  if (sceneId === "Scene09") {
    const remaining = Math.max(0, Math.ceil(4 * (1 - progress)));
    return (
      <div
        style={{
          position: "absolute",
          top: "16%",
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 240,
          fontWeight: 900,
          color: "rgba(255,255,255,0.92)",
          textShadow: "0 10px 40px rgba(0,0,0,0.5)",
          zIndex: 7,
          fontFamily: "Arial",
        }}
      >
        {remaining > 0 ? remaining : "GO!"}
      </div>
    );
  }

  return null;
};
