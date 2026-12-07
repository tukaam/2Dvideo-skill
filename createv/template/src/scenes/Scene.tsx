import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES, getSceneFrameRange } from "../scenesConfig";
import type { CameraMove, Focus, Gesture, LayerStack, PaletteKey } from "../theme";
import { palette as getPalette } from "../theme";
import { Backdrop } from "../components/Backdrop";
import { HeroCharacter } from "../../assets/HeroCharacter";
import { Meera } from "../../assets/Meera";
import { KineticCaption } from "../components/KineticCaption";
import { Atmosphere, ColorGrade, DepthHaze, Foreground, Halation, LightBloom } from "../components/Layers";
import { ImpactFrame, Smear, WhipIn } from "../components/Motion";
import { DrawingRateProvider } from "../motion/motionContext";
import { hitFrameFor } from "../motion/timing";
import type { DrawingRate } from "../motion/timing";
import {
  SpeedLines,
  VignetteGlow,
  FilmGrain,
  AnimeSparkles,
  DarkAura,
  SunBeams,
  ChibiBurst,
} from "../components/Vfx";

export interface SceneProps {
  sceneId: string;
}

/** Dev-only scene badge. Off so deliverables look production-ready. */
const SHOW_SCENE_LABELS = false;

export const Scene: React.FC<SceneProps> = ({ sceneId }) => {
  const frame = useCurrentFrame();
  const entry = SCENES.find((s) => s.id === sceneId);
  if (!entry) return null;

  const [start, end] = getSceneFrameRange(entry);
  const duration = Math.max(1, end - start);
  const progress = Math.min(1, Math.max(0, (frame - start) / duration));

  const theme = getPalette((entry as ExtraScene).palette);
  const backdrop = (entry as ExtraScene).backdrop ?? "studio";
  const camera = (entry as ExtraScene).cameraMove ?? "push";
  const focus = (entry as ExtraScene).focus ?? "both";
  const role = (entry as ExtraScene).role ?? legacyRole(entry.id);

  // Camera motion — a slow, deliberate move per scene keeps the frame alive.
  const cam = cameraTransform(camera, progress);

  // Characters walk in during the first few frames. Start partly visible so a
  // hard cut never shows an empty stage for the first frame.
  const enter = Math.min(1, 0.34 + progress / 0.14);
  const gestureA = ((entry as ExtraScene).gestureA ?? "idle") as Gesture;
  const gestureM = ((entry as ExtraScene).gestureM ?? "idle") as Gesture;
  /* A hand that is waving, pointing or thinking is not holding a cup — drop it
     so the cup never floats away from the palm. */
  const cupInHand = !["wave", "point", "think"].includes(gestureA);

  const cast = castFor(focus, (entry as ExtraScene).aryanExpression, (entry as ExtraScene).meeraExpression, progress);

  /* Enhancement layer stack — per-scene air, highlights and colour temperature.
     Defaults are derived from the palette so a hand-written config still works. */
  const stack: LayerStack = (entry as ExtraScene).layers ?? {};
  const haze = stack.haze ?? 0.32;
  const bloom = stack.bloom ?? (theme.dark ? 0.34 : 0.46);
  const grade = stack.grade ?? (theme.dark ? "cool" : "warm");
  const halation = stack.halation ?? 0.28;
  const atmosphere = stack.atmosphere ?? "dust";
  const foreground = stack.foreground ?? "bokeh";

  /* ── anime timing ───────────────────────────────────────────────────────
     Every shot gets one acting beat: a wind-up, an action that overshoots and
     settles, a 1-frame smear on the fastest part of the move, and (on impact
     beats) a 1–2 frame impact frame. All of it is frame-driven and local to the
     shot, so a cut never inherits the previous beat's state. */
  const extra = entry as ExtraScene;
  const localFrame = frame - start;
  const hit = hitFrameFor(duration, extra.hitAt ?? 0.34);
  const impact = extra.impact ?? ["hook", "count", "win", "truth", "loop"].includes(role);
  const drawingRate: DrawingRate = extra.drawingRate ?? 1;
  const whip =
    (extra.whipIn ?? ["hook", "count", "win", "shift", "demo", "loop"].includes(role)) &&
    entry.id !== SCENES[0].id;
  const smearDir: 1 | -1 = role === "cost" || role === "hard" ? -1 : 1;
  const smearTravel = role === "count" || role === "hook" ? 110 : 72;

  /* Mood-driven 2D VFX: every beat gets effects that fit the emotion, while
     the locked cast design never changes. */
  const moodIn = Math.min(1, progress / 0.12);
  const happyBeat =
    cast.meeraExpression === "happy" ||
    cast.aryanExpression === "glint" ||
    cast.aryanExpression === "chibi" ||
    ["win", "proof", "loop", "demo"].includes(role);
  const panicBeat = cast.meeraExpression === "panic" || cast.meeraExpression === "surprised" || role === "cost";
  const actionBeat = ["hook", "count", "truth", "shift"].includes(role);
  const cozyBeat = !theme.dark && ["cafe", "sunset", "candy", "sand"].includes((entry as ExtraScene).palette ?? "");


  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: theme.from }}>
      {/* ── stage: background + decor + characters move with the camera ── */}
      <WhipIn frame={whip ? localFrame : 999} duration={6} dir={smearDir}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: cam.transform,
            transformOrigin: cam.origin,
          }}
        >
        <Backdrop kind={backdrop} palette={theme} progress={progress} />

        {/* L1 — depth haze separates the world from the cast */}
        <DepthHaze palette={theme} strength={haze} />

        {/* cozy sunbeams / dramatic aura behind the cast */}
        {cozyBeat && <SunBeams color={theme.highlight} intensity={0.3 * moodIn} />}
        {panicBeat && <DarkAura intensity={0.4 * moodIn} color={theme.dark ? "#7c3aed" : "#5b2a86"} />}

        <SceneDecor role={role} progress={progress} theme={theme} />

        {actionBeat && (
          <SpeedLines
            intensity={0.22 * moodIn}
            color="rgba(255,255,255,0.82)"
            count={16}
            direction={role === "count" ? "horizontal" : "radial"}
            spinSpeed={role === "count" ? 0 : 2}
          />
        )}
        {cast.aryanExpression === "chibi" && <ChibiBurst color={theme.highlight} />}

        {cast.meera && (
          <DrawingRateProvider rate={drawingRate}>
            <Smear frame={localFrame} hit={hit} dir={smearDir} travel={smearTravel} len={1}>
              <div style={{ position: "absolute", inset: 0, transform: `translateX(${-cam.parallax * 0.6}px)` }}>
                <Meera
                  expression={cast.meeraExpression}
                  gesture={gestureM}
                  x={cast.meeraX}
                  y={cast.meeraY}
                  size={cast.meeraSize}
                  flip={cast.meeraFlip}
                  speaking={entry.speaker === "MEERA"}
                  enter={enter}
                />
              </div>
            </Smear>
          </DrawingRateProvider>
        )}
        {cast.aryan && (
          <DrawingRateProvider rate={drawingRate}>
            <Smear frame={localFrame} hit={hit} dir={smearDir} travel={smearTravel} len={1}>
              <div style={{ position: "absolute", inset: 0, transform: `translateX(${-cam.parallax * 0.4}px)` }}>
                <HeroCharacter
                  expression={cast.aryanExpression}
                  gesture={gestureA}
                  x={cast.aryanX}
                  y={cast.aryanY}
                  size={cast.aryanSize}
                  withCup={cast.aryanCup && cupInHand}
                  speaking={entry.speaker === "ARYAN"}
                  enter={enter}
                />
              </div>
            </Smear>
          </DrawingRateProvider>
        )}

        {/* success sparkles float above the cast */}
        {happyBeat && <AnimeSparkles count={12} color={theme.highlight} strength={0.85 * moodIn} />}

        {/* L5/L6 — air in front of the cast: bokeh + drifting particles */}
        <Foreground kind={foreground} color={theme.highlight} strength={0.42 * moodIn} />
        <Atmosphere kind={atmosphere} color={theme.highlight} strength={0.5} />
        </div>
      </WhipIn>

      {/* the 1–2 frame impact punctuation on the beat's hit frame */}
      {impact && (
        <ImpactFrame
          frame={localFrame}
          hit={hit}
          len={2}
          color={theme.dark ? "#ffffff" : "#1b1b2f"}
          invert={theme.dark}
        />
      )}

      {/* L7/L8 — lens stack: bloom, colour grade, halation */}
      <LightBloom palette={theme} strength={bloom} progress={progress} />
      <ColorGrade kind={grade} dark={theme.dark} strength={0.5} />
      <VignetteGlow strength={0.3} />
      <Halation color={theme.highlight} strength={halation} />

      {/* Loop flash: Scene01 opens and the last scene closes on a white flash so
          the hard cut back to frame 0 reads as a seamless loop. */}
      {(() => {
        const local = frame - start;
        let flash = 0;
        if (entry.id === "Scene01") flash = Math.max(0, 1 - local / 5);
        if (entry.id === SCENES[SCENES.length - 1].id) flash = Math.max(0, 1 - (duration - local) / 5);
        if (flash <= 0) return null;
        return (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "#fff",
              opacity: Math.min(0.9, flash),
              zIndex: 200,
              pointerEvents: "none",
            }}
          />
        );
      })()}

      {/* Kinetic English captions (subtitles are always English) */}
      <KineticCaption
        textEn={entry.voEn}
        textHi={entry.voHi}
        speaker={entry.speaker}
        startFrame={start}
        duration={duration}
        highlightWords={highlightsFor(entry.voEn)}
      />

      <FilmGrain opacity={0.05} />

      {SHOW_SCENE_LABELS && (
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
      )}

      {/* Optional on-screen label (e.g. "MYTH", "STEP 2") */}
      {(entry as ExtraScene).label && <SceneLabel text={(entry as ExtraScene).label!} theme={theme} progress={progress} />}

      {/* Brand tag */}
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

/* ------------------------------------------------------------------ helpers */

type ExtraScene = {
  palette?: PaletteKey;
  backdrop?: string;
  cameraMove?: CameraMove;
  focus?: Focus;
  gestureA?: Gesture;
  gestureM?: Gesture;
  aryanExpression?: "calm" | "smirk" | "glint" | "sip" | "chibi";
  meeraExpression?: "panic" | "focused" | "surprised" | "happy" | "calm";
  label?: string;
  /** narrative beat: hook | hard | cost | pause | shift | win | proof | scale | count | loop | truth | demo | ask */
  role?: string;
  /** enhancement layer stack for this beat */
  layers?: LayerStack;
  /** human-readable layer stack that produced `prompt` */
  layerStack?: string[];
  /** 1 = every frame, 2 = on twos (12 drawings/s), 3 = on threes (8 drawings/s) */
  drawingRate?: DrawingRate;
  /** where the action lands inside the shot, 0..1 */
  hitAt?: number;
  /** 1–2 frame impact punctuation on the hit frame */
  impact?: boolean;
  /** 4–6 frame whip pan at the head of this shot */
  whipIn?: boolean;
};

/** Older configs only had ids; map them back to the original beat roles. */
function legacyRole(id: string): string {
  const map: Record<string, string> = {
    Scene01: "hook",
    Scene02: "hard",
    Scene03: "cost",
    Scene04: "pause",
    Scene05: "shift",
    Scene06: "win",
    Scene07: "proof",
    Scene08: "scale",
    Scene09: "count",
    Scene10: "loop",
  };
  return map[id] ?? "shift";
}

function cameraTransform(move: CameraMove, p: number): { transform: string; origin: string; parallax: number } {
  const ease = p * p * (3 - 2 * p);
  switch (move) {
    case "push":
      return { transform: `scale(${1 + ease * 0.07})`, origin: "50% 55%", parallax: 0 };
    case "pull":
      return { transform: `scale(${1.09 - ease * 0.07})`, origin: "50% 50%", parallax: 0 };
    case "pan-left":
      return { transform: `scale(1.06) translateX(${3 - ease * 6}%)`, origin: "50% 50%", parallax: 8 };
    case "pan-right":
      return { transform: `scale(1.06) translateX(${-3 + ease * 6}%)`, origin: "50% 50%", parallax: 8 };
    case "handheld":
      return {
        transform: `scale(1.04) translate(${Math.sin(p * 9) * 6}px, ${Math.cos(p * 7) * 5}px) rotate(${Math.sin(p * 5) * 0.5}deg)`,
        origin: "50% 50%",
        parallax: 4,
      };
    case "static":
    default:
      return { transform: "none", origin: "50% 50%", parallax: 0 };
  }
}

/** Assign positions + expressions from the scene focus, with no fixed switch. */
function castFor(
  focus: Focus,
  aryanExpression?: ExtraScene["aryanExpression"],
  meeraExpression?: ExtraScene["meeraExpression"],
  progress = 0.5
) {
  const meera = focus === "meera" || focus === "both";
  const aryan = focus === "aryan" || focus === "both";
  const solo = focus === "meera" || focus === "aryan";

  const meeraX = focus === "both" ? 0.3 : 0.5;
  const aryanX = focus === "both" ? 0.71 : 0.5;

  return {
    meera,
    aryan,
    meeraExpression: (meeraExpression ?? (progress < 0.5 ? "focused" : "happy")) as
      | "panic" | "focused" | "surprised" | "happy" | "calm",
    aryanExpression: (aryanExpression ?? "calm") as "calm" | "smirk" | "glint" | "sip" | "chibi",
    meeraX,
    meeraY: 0.55,
    meeraSize: solo ? 560 : 440,
    meeraFlip: focus === "both",
    aryanX,
    aryanY: 0.55,
    aryanSize: solo ? 580 : 500,
    aryanCup: aryanExpression !== "sip" ? true : true,
  };
}

/** Words worth highlighting: numbers, money, emphasis capitals, power words. */
function highlightsFor(text: string): string[] {
  const power = ["stop", "never", "always", "free", "fast", "slow", "win", "wins", "lost", "myth", "truth", "secret", "wrong", "right", "smart", "hard", "now", "why", "how"];
  const words = text.split(/\s+/).map((w) => w.replace(/[^A-Za-z0-9%₹$]/g, ""));
  const picks = words.filter(
    (w) => w.length > 2 && (/\d/.test(w) || (w.length > 3 && w === w.toUpperCase()) || power.includes(w.toLowerCase()))
  );
  return Array.from(new Set(picks.map((w) => w.toLowerCase()))).slice(0, 6);
}

const SceneLabel: React.FC<{ text: string; theme: ReturnType<typeof getPalette>; progress: number }> = ({
  text,
  theme,
  progress,
}) => {
  const pop = Math.min(1, progress / 0.18);
  const scale = 0.86 + pop * 0.14;
  return (
    <div
      style={{
        position: "absolute",
        top: "9%",
        left: "50%",
        transform: `translateX(-50%) scale(${scale})`,
        padding: "14px 40px",
        borderRadius: 999,
        background: theme.dark ? "rgba(0,0,0,0.42)" : "rgba(255,255,255,0.42)",
        border: `3px solid ${theme.accent}`,
        color: theme.dark ? "#fff" : "#1f2937",
        fontWeight: 900,
        fontSize: 44,
        letterSpacing: 6,
        fontFamily: "Arial, sans-serif",
        zIndex: 110,
        opacity: pop,
        backdropFilter: "blur(6px)",
      }}
    >
      {text}
    </div>
  );
};

/** Beat-specific visual metaphors — driven by narrative role, not scene id. */
const SceneDecor: React.FC<{
  role: string;
  progress: number;
  theme: ReturnType<typeof getPalette>;
}> = ({ role, progress, theme }) => {
  const frame = useCurrentFrame();

  if (role === "cost") {
    // Crowd grid: many people repeating the same behaviour
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 2, opacity: 0.72 }}>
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
                background: i % 3 === 0 ? theme.accent : i % 3 === 1 ? theme.accent2 : "#ffffff",
                opacity: appear * 0.9,
                transform: `scale(${0.6 + appear * 0.4}) translateY(${Math.sin(frame / 12 + i) * 1.5}px)`,
              }}
            />
          );
        })}
      </div>
    );
  }

  if (role === "scale") {
    // Scale / orbit metaphor — a planet high in frame, behind the cast so it
    // never covers a face.
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          paddingTop: "6%",
        }}
      >
        <div
          style={{
            width: 280,
            height: 280,
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 35%, ${theme.highlight}, ${theme.accent2})`,
            boxShadow: `0 0 90px ${theme.accent}aa`,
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
                  border: `3px solid ${theme.accent}`,
                  borderRadius: "50%",
                  opacity: 0.55 - ring * 0.13,
                  transform: `rotate(${frame * (0.5 + ring * 0.2)}deg) scaleY(0.4)`,
                }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (role === "pause" || role === "loop") {
    // Rising steam / sparkle puffs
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
                background: "rgba(255,255,255,0.26)",
                filter: "blur(10px)",
                opacity: (1 - t) * 0.55,
              }}
            />
          );
        })}
      </div>
    );
  }

  if (role === "proof") {
    // Split-screen compare
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 5, background: "rgba(255,255,255,0.45)" }} />
        <div style={{ position: "absolute", top: "22%", left: 0, width: "50%", textAlign: "center", color: theme.highlight, fontWeight: 900, fontSize: 40, fontFamily: "Arial" }}>
          BETTER
        </div>
        <div style={{ position: "absolute", top: "22%", left: "50%", width: "50%", textAlign: "center", color: "#ffd0d0", fontWeight: 900, fontSize: 40, fontFamily: "Arial", textDecoration: "line-through" }}>
          WORSE
        </div>
      </div>
    );
  }

  if (role === "count") {
    const remaining = Math.max(0, Math.ceil(4 * (1 - progress)));
    return (
      <div
        style={{
          position: "absolute",
          top: "16%",
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 220,
          fontWeight: 900,
          color: "rgba(255,255,255,0.9)",
          textShadow: "0 10px 40px rgba(0,0,0,0.5)",
          zIndex: 2,
          fontFamily: "Arial",
        }}
      >
        {remaining > 0 ? remaining : "GO!"}
      </div>
    );
  }

  return null;
};
