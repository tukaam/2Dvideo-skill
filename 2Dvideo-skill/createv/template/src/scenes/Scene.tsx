import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES, STYLE, SOCIAL, getSceneFrameRange } from "../scenesConfig";
import type { CameraMove, Focus, Gesture, LayerStack, PaletteKey } from "../theme";
import { palette as getPalette } from "../theme";
import { getSkin } from "../style";
import { Backdrop } from "../components/Backdrop";
import { HeroCharacter } from "../../assets/HeroCharacter";
import { Meera } from "../../assets/Meera";
import { SimpleGraphics } from "../components/SimpleGraphics";
import { StoryDevice } from "../components/StoryDevice";
import { KineticCaption } from "../components/KineticCaption";
import { StyleLayer } from "../components/StyleLayer";
import { Atmosphere, ColorGrade, DepthHaze, Foreground, Halation, LightBloom } from "../components/Layers";
import { ImpactFrame, Smear, WhipIn, WhipOut } from "../components/Motion";
import { BeatGraphics } from "../components/BeatGraphics";
import { KineticScene } from "../components/KineticScene";
import { BeatProvider, DrawingRateProvider } from "../motion/motionContext";
import { cameraPunch, cameraShake, secondBeat } from "../motion/performance";
import { clamp01, hitFrameFor, rnd } from "../motion/timing";
import type { DrawingRate } from "../motion/timing";
import {
  SpeedLines,
  VignetteGlow,
  FilmGrain,
  AnimeSparkles,
  DarkAura,
  SunBeams,
  ChibiBurst,
  LightSweep,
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
  /* One style per video: `createv --style ukiyoe` writes STYLE, and every shot
     shares its paper, duotone and caption voice. */
  const skin = getSkin(STYLE);
  /* Light-stock print styles (ink wash, ukiyo-e, riso, newsprint) are printed
     on paper, not shot through a lens: haze, colour grade and lens vignette
     would only dirty the sheet, so their own paper/ink layers carry the look. */
  const printStock = !!skin.lightCaption;
  const backdrop = (entry as ExtraScene).backdrop ?? "studio";
  const camera = (entry as ExtraScene).cameraMove ?? "push";
  const focus = (entry as ExtraScene).focus ?? "both";
  /* "none" is a real choice, not an accident: some beats land harder as pure
     motion design (a chart, a countdown, a stamp) than as two people talking
     about it. Those shots get KineticScene instead of a stage with nobody on it. */
  const castFree = focus === "none";
  const role = (entry as ExtraScene).role ?? legacyRole(entry.id);

  // Camera motion — a deliberate move per scene, plus a live handheld drift
  // and a mid-shot cut-in, so the frame is never a static photograph.
  const directed = entry.directing;
  const reaction = directed?.shot === "reaction";
  const emphasized = !directed || directed.transition === "push" || directed.transition === "whip";
  const zoom = directed?.shot === "insert" ? 1.38 : reaction || directed?.shot === "close" ? 1.16 : 1;
  const cam = directed && camera === "static" ? {transform:`scale(${zoom})`,origin:"50% 53%",parallax:0} : cameraTransform(camera, progress, frame);

  // Characters walk in during the first few frames. Start partly visible so a
  // hard cut never shows an empty stage for the first frame.
  const enter = Math.min(1, 0.34 + progress / 0.14);
  const gestureA = reaction ? (progress < .6 ? "idle" : "think") : ((entry as ExtraScene).gestureA ?? "idle") as Gesture;
  const gestureM = reaction ? "idle" : ((entry as ExtraScene).gestureM ?? "idle") as Gesture;
  /* A hand that is waving, pointing or thinking is not holding a prop — drop it
     so the cup / phone / book never floats away from the palm. */
  const cupInHand = !["wave", "point", "think"].includes(gestureA);

  const cast = castFor(focus, (entry as ExtraScene).aryanExpression, reaction ? (progress < .45 ? "calm" : "surprised") : (entry as ExtraScene).meeraExpression, progress, role);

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
  const energy = ENERGY[role] ?? 1.1;
  const impact = emphasized && (extra.impact ?? ["hook", "count", "win", "truth", "loop"].includes(role));
  const drawingRate: DrawingRate = extra.drawingRate ?? 1;
  /* Every cut moves. A hard cut with no motion at the head is what makes a
     montage feel like a slideshow; the whip carries the eye across the edit. */
  const whip = directed ? directed.transition === "whip" : entry.id !== SCENES[0].id;
  const smearDir: 1 | -1 = role === "cost" || role === "hard" ? -1 : 1;
  const smearTravel = role === "count" || role === "hook" ? 110 : 72;

  /* Second beat: long shots get a quick cut-in halfway through the hold, with
     its own 1-frame smear and hop, so a 4 s shot plays like two set-ups. */
  const second = directed ? null : secondBeat(hit, duration);
  const cutT = second !== null ? clamp01((localFrame - (second - 3)) / 6) : 0;
  const cutEase = 1 - Math.pow(1 - cutT, 3);
  const cutScale = 1 + cutEase * 0.085;
  const cutX = (1 - cutEase) * -18 * smearDir;

  /* Camera performance: a punch-in on the hit plus a short impact shake.
     Applied on top of the scene's own push/pull so the move still reads. */
  const punch = (1 + (emphasized ? cameraPunch(localFrame, hit, energy) : 0)) * cutScale;
  const shake = emphasized ? cameraShake(localFrame, hit, energy) : {x:0,y:0};
  const camTransform =
    `${cam.transform === "none" ? "" : `${cam.transform} `}scale(${punch.toFixed(4)}) translate(${(shake.x + cutX).toFixed(2)}px, ${(shake.y + (second !== null && localFrame >= second - 3 && localFrame <= second + 2 ? (rnd(localFrame) - 0.5) * 10 : 0)).toFixed(2)}px)`.trim();
  const isLastScene = entry.id === SCENES[SCENES.length - 1].id;

  /* Mood-driven 2D VFX: every beat gets effects that fit the emotion, while
     the cast look stays exactly as configured for this video. */
  const moodIn = Math.min(1, progress / 0.12);
  const happyBeat =
    cast.meeraExpression === "happy" ||
    cast.aryanExpression === "glint" ||
    cast.aryanExpression === "chibi" ||
    ["win", "proof", "loop", "demo"].includes(role);
  const panicBeat = cast.meeraExpression === "panic" || cast.meeraExpression === "surprised" || role === "cost";
  const actionBeat = ["hook", "count", "truth", "shift"].includes(role);
  const cozyBeat = !theme.dark && ["cafe", "sunset", "candy", "sand"].includes((entry as ExtraScene).palette ?? "");


  if (SOCIAL.graphics) return <>
    <SimpleGraphics role={role} text={(SOCIAL.captions === "hi" || (SOCIAL.captions === "off" && SOCIAL.voice === "hi")) ? entry.voHi : entry.voEn} progress={progress} index={SCENES.indexOf(entry)+1} accent="#64e5cb" />
    {SOCIAL.captions === "dual" && <KineticCaption textEn="" textHi={entry.voHi} speaker={entry.speaker} startFrame={start} duration={duration} safe={SOCIAL.safe} mode="hi" timing={entry.wordStarts} />}
    {SOCIAL.overlay && <div style={{position:"absolute",inset:`10% ${SOCIAL.safe[2]}% ${SOCIAL.safe[0]}% ${SOCIAL.safe[1]}%`,border:"3px dashed #ff41a1",zIndex:150,pointerEvents:"none"}} />}
  </>;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: theme.from }}>
      {/* ── stage: background + decor + characters move with the camera ── */}
      <WhipIn frame={whip ? localFrame : 999} duration={energy > 1.4 ? 5 : 6} dir={smearDir}>
        <WhipOut remaining={isLastScene || (directed && !whip) ? 999 : duration - localFrame} duration={4} dir={smearDir}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: camTransform,
            transformOrigin: cam.origin,
          }}
        >
        {directed && ["consequence","action","question","insert"].includes(directed.shot) && <div style={{position:"absolute",zIndex:8,top:"16%",left:"10%",width:"70%",fontSize:48,fontWeight:900,color:theme.highlight,textShadow:"0 3px 12px #111"}}>{directed.shot === "question" ? "WHAT IF?" : directed.shot === "action" ? "▶ THE MOVE" : directed.shot === "insert" ? "↳ THE METHOD" : "THE RESULT"}</div>}
        {SOCIAL.pilot && directed && !reaction && <StoryDevice shot={directed.shot} progress={progress} color={theme.highlight} />}
        <Backdrop kind={backdrop} palette={theme} progress={progress} style={STYLE} />

        {/* L1 — depth haze separates the world from the cast */}
        <DepthHaze palette={theme} strength={printStock ? haze * 0.18 : haze} />

        {/* warm floor pool: gives the cast a lit stage to stand on so their
            shoes never sink into a dark floor, and adds depth to the shot */}
        {!castFree && (
          <div
            style={{
              position: "absolute",
              left: "-10%",
              right: "-10%",
              bottom: "4%",
              height: "32%",
              background:
                "radial-gradient(ellipse at 50% 60%, rgba(255,238,205,0.30) 0%, rgba(255,238,205,0.12) 40%, rgba(255,238,205,0) 72%)",
              zIndex: 1,
              pointerEvents: "none",
            }}
          />
        )}

        {/* style treatment, world half: paper stock, ink duotone, plate offset,
            halftone / drafting grid. Sits under the cast so the characters keep
            the video's configured cast colours — the *world* is the print. */}
        <StyleLayer skin={skin} variant="ground" />

        {/* cozy sunbeams / dramatic aura behind the cast */}
        {cozyBeat && <SunBeams color={theme.highlight} intensity={(printStock ? 0.18 : 0.3) * moodIn} />}
        {panicBeat && <DarkAura intensity={0.4 * moodIn} color={theme.dark ? "#7c3aed" : "#5b2a86"} />}

        {/* SceneDecor is furniture drawn *behind* the cast. With no cast it would
            sit in the middle of the type, so a graphic-only beat composes itself. */}
        {!castFree && <SceneDecor role={role} progress={progress} theme={theme} />}

        {/* moving beat furniture: chevrons, cogs, coins, stamps, step cards */}
        {castFree ? (
          <KineticScene role={role} theme={theme} progress={progress} energy={energy} />
        ) : (
          <BeatGraphics role={role} theme={theme} progress={progress} />
        )}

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

        {/* GLOBAL beats: the rigs measure local frames from `start`, so the hit
            is handed over in global frames (start + local hit). */}
        {cast.meera && (
          <DrawingRateProvider rate={drawingRate}>
            <BeatProvider beat={{ start, duration, hit: start + hit, energy, partner: cast.aryan ? 1 : 0 }}>
              <Smear frame={localFrame} hit={emphasized ? hit : -999} hit2={second} dir={smearDir} travel={smearTravel} len={1} originX={cast.meeraX * 100}>
                <div style={{ position: "absolute", inset: 0, zIndex: 4, transform: `translateX(${-cam.parallax * 0.6}px)` }}>
                  <Meera
                    expression={cast.meeraExpression}
                    gesture={gestureM}
                    x={cast.meeraX}
                    y={cast.meeraY}
                    size={cast.meeraSize}
                    flip={cast.meeraFlip}
                    speaking={!reaction && entry.speaker === "MEERA"}
                    enter={enter}
                  />
                </div>
              </Smear>
            </BeatProvider>
          </DrawingRateProvider>
        )}
        {cast.aryan && (
          <DrawingRateProvider rate={drawingRate}>
            <BeatProvider beat={{ start, duration, hit: start + hit, energy, partner: cast.meera ? -1 : 0 }}>
              <Smear frame={localFrame} hit={emphasized ? hit : -999} hit2={second} dir={smearDir} travel={smearTravel} len={1} originX={cast.aryanX * 100}>
                <div style={{ position: "absolute", inset: 0, zIndex: 4, transform: `translateX(${-cam.parallax * 0.4}px)` }}>
                  <HeroCharacter
                    expression={cast.aryanExpression}
                    gesture={gestureA}
                    x={cast.aryanX}
                    y={cast.aryanY}
                    size={cast.aryanSize}
                    withCup={cast.aryanCup && cupInHand}
                    speaking={!reaction && entry.speaker === "ARYAN"}
                    enter={enter}
                  />
                </div>
              </Smear>
            </BeatProvider>
          </DrawingRateProvider>
        )}

        {/* success sparkles float above the cast */}
        {happyBeat && <AnimeSparkles count={12} color={theme.highlight} strength={0.85 * moodIn} />}

        {/* living light: drifting key light + a sheen that crosses each shot */}
        <LightSweep
          color={theme.highlight}
          intensity={printStock ? 0.12 : theme.dark ? 0.34 : 0.42}
          progress={progress}
        />

        {/* L5/L6 — air in front of the cast: bokeh + drifting particles */}
        <Foreground kind={foreground} color={theme.highlight} strength={(printStock ? 0.2 : 0.42) * moodIn} />
        <Atmosphere kind={atmosphere} color={theme.highlight} strength={printStock ? 0.3 : 0.5} />

        {/* style treatment, finish half: plate drift + light overprint + ink
            bleed at the frame edge, applied over everything so the cast sits
            on the same sheet */}
        <StyleLayer skin={skin} variant="finish" />
        </div>
      </WhipOut>
      </WhipIn>

      {/* style treatment, sheet half: print border, cartouche, crop marks,
          title block and stamp stay fixed to the screen while the camera moves */}
      <StyleLayer skin={skin} variant="frame" />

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

      {/* L7/L8 — lens stack: bloom, colour grade, halation. Light-stock print
          styles skip it: their stock, duotone and edge ink already live in
          StyleLayer and a cinematic grade only muddies the paper. */}
      {!printStock && (
        <>
          <LightBloom palette={theme} strength={bloom} progress={progress} />
          <ColorGrade kind={grade} dark={theme.dark} strength={0.5} />
          <VignetteGlow strength={0.3} />
          <Halation color={theme.highlight} strength={halation} />
        </>
      )}

      {/* Loop flash: Scene01 opens and the last scene closes on a short white
          flash so the cut back to frame 0 reads as a seamless loop. Kept to
          3 frames and half strength — a long white hold hides the hook. */}
      {(() => {
        if (!SOCIAL.loop) return null;
        const local = frame - start;
        let flash = 0;
        if (entry.id === "Scene01") flash = Math.max(0, 1 - local / 3);
        if (entry.id === SCENES[SCENES.length - 1].id) flash = Math.max(0, 1 - (duration - local) / 3);
        if (flash <= 0) return null;
        return (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "#fff",
              opacity: Math.min(0.5, flash * 0.5),
              zIndex: 200,
              pointerEvents: "none",
            }}
          />
        );
      })()}

      {/* Legibility scrim: keeps white subtitles readable over a bright floor or
          a peach wall without hiding the artwork. Three stops so the top edge
          never shows as a band across the frame. Tinted with the style's ink so
          a print look gets an ink wash under the type, not a grey rectangle.
          Styles printed on light stock drop the scrim: their captions are dark
          ink on paper and a slab under them would break the sheet. */}
      {!skin.lightCaption && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "36%",
            background: `linear-gradient(to top, rgba(${skin.scrim},0.46) 0%, rgba(${skin.scrim},0.24) 36%, rgba(${skin.scrim},0.09) 68%, rgba(${skin.scrim},0) 100%)`,
            zIndex: 99,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Kinetic English captions (subtitles are always English) */}
      {SOCIAL.captions !== "off" && <KineticCaption
        safe={SOCIAL.safe}
        timing={entry.wordStarts}
        mode={SOCIAL.captions === "dual" ? "both" : SOCIAL.captions === "hi" ? "hi" : "en"}
        textEn={entry.voEn}
        textHi={entry.voHi}
        speaker={entry.speaker}
        startFrame={start}
        duration={duration}
        highlightWords={highlightsFor(entry.voEn)}
        font={skin.caption.font}
        weight={skin.caption.weight}
        color={skin.caption.color}
        highlightA={skin.caption.highlightA}
        highlightM={skin.caption.highlightM}
        textShadow={skin.caption.shadow}
      />}
      {SOCIAL.overlay && <div style={{position:"absolute",inset:`10% ${SOCIAL.safe[2]}% ${SOCIAL.safe[0]}% ${SOCIAL.safe[1]}%`,border:"3px dashed #ff41a1",zIndex:150,pointerEvents:"none"}} />}

      <FilmGrain opacity={skin.grain} />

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

/** How hard each beat performs: speed, hop height, punch-in, shake. */
const ENERGY: Record<string, number> = {
  hook: 1.5,
  hard: 1.05,
  cost: 1.2,
  pause: 0.85,
  shift: 1.35,
  win: 1.5,
  proof: 1.15,
  scale: 1.0,
  count: 1.55,
  loop: 1.3,
  truth: 1.4,
  demo: 1.2,
  ask: 1.15,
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

function cameraTransform(
  move: CameraMove,
  p: number,
  frame: number
): { transform: string; origin: string; parallax: number } {
  const ease = p * p * (3 - 2 * p);
  /* handheld air: even a "static" shot breathes, so the frame is never a still */
  const dx = Math.sin(frame / 31) * 5 + Math.sin(frame / 17) * 2;
  const dy = Math.cos(frame / 43) * 4;
  const rot = Math.sin(frame / 59) * 0.35;
  const air = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg)`;
  switch (move) {
    case "push":
      return { transform: `scale(${(1 + ease * 0.13).toFixed(4)}) ${air}`, origin: "50% 58%", parallax: 0 };
    case "pull":
      return { transform: `scale(${(1.16 - ease * 0.13).toFixed(4)}) ${air}`, origin: "50% 52%", parallax: 0 };
    case "pan-left":
      return { transform: `scale(1.12) translateX(${(4.5 - ease * 9).toFixed(2)}%) ${air}`, origin: "50% 52%", parallax: 14 };
    case "pan-right":
      return { transform: `scale(1.12) translateX(${(-4.5 + ease * 9).toFixed(2)}%) ${air}`, origin: "50% 52%", parallax: 14 };
    case "handheld":
      return {
        transform: `scale(1.08) translate(${(Math.sin(p * 9) * 13 + dx).toFixed(1)}px, ${(Math.cos(p * 7) * 11 + dy).toFixed(1)}px) rotate(${(Math.sin(p * 5) * 1.2 + rot).toFixed(2)}deg)`,
        origin: "50% 52%",
        parallax: 8,
      };
    case "static":
    default:
      return { transform: `scale(${(1.03 + ease * 0.03).toFixed(4)}) ${air}`, origin: "50% 55%", parallax: 0 };
  }
}

/** Roles that play as close-ups / wide shots, so the edit has real shot variety. */
const CLOSE_ROLES = ["hook", "win", "pause", "truth", "count", "loop"];
const WIDE_ROLES = ["scale", "ask", "cost"];

/** Assign positions, framing and expressions from the scene focus. */
function castFor(
  focus: Focus,
  aryanExpression?: ExtraScene["aryanExpression"],
  meeraExpression?: ExtraScene["meeraExpression"],
  progress = 0.5,
  role = ""
) {
  const meera = focus === "meera" || focus === "both";
  const aryan = focus === "aryan" || focus === "both";
  const solo = focus === "meera" || focus === "aryan";
  const shot = CLOSE_ROLES.includes(role) ? "close" : WIDE_ROLES.includes(role) ? "wide" : "medium";

  const meeraX = focus === "both" ? (shot === "wide" ? 0.28 : 0.3) : 0.5;
  const aryanX = focus === "both" ? (shot === "wide" ? 0.72 : 0.7) : 0.5;
  const soloScale = shot === "close" ? 1.3 : shot === "wide" ? 0.88 : 1.06;
  const duoScale = shot === "close" ? 1.1 : shot === "wide" ? 0.9 : 1;

  return {
    meera,
    aryan,
    meeraExpression: (meeraExpression ?? (progress < 0.5 ? "focused" : "happy")) as
      | "panic" | "focused" | "surprised" | "happy" | "calm",
    aryanExpression: (aryanExpression ?? "calm") as "calm" | "smirk" | "glint" | "sip" | "chibi",
    meeraX,
    meeraY: solo ? 0.5 : 0.53,
    meeraSize: solo ? Math.round(600 * soloScale) : Math.round(500 * duoScale),
    meeraFlip: focus === "both",
    aryanX,
    aryanY: solo ? 0.5 : 0.53,
    aryanSize: solo ? Math.round(620 * soloScale) : Math.round(550 * duoScale),
    aryanCup: true,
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
    /* A crowd standing along the floor line: the repetition is the point.
       Each figure gets a head, body, arms and legs so the row reads as people
       rather than as a fence of blobs, and every sixth one is tinted so the
       group has rhythm. */
    const ink = theme.dark ? "rgba(255,255,255,0.20)" : "rgba(20,26,48,0.28)";
    const accentInk = theme.dark ? "rgba(255,255,255,0.34)" : theme.accent;
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const appear = Math.min(1, Math.max(0, (frame - i * 2.2) / 14));
          const bob = Math.sin(frame / 10 + i * 1.9) * 2.2;
          const scale = 0.76 + (i % 3) * 0.13;
          const c = i % 6 === 0 ? accentInk : ink;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${3 + i * 5.4}%`,
                bottom: `${26.5 + (i % 2) * 1.4}%`,
                width: 54,
                height: 106,
                opacity: appear * 0.92,
                transform: `translateY(${bob}px) scale(${scale})`,
                transformOrigin: "50% 100%",
              }}
            >
              <div style={{ position: "absolute", left: 18, top: 0, width: 20, height: 20, borderRadius: "50%", background: c }} />
              <div style={{ position: "absolute", left: 12, top: 19, width: 32, height: 46, borderRadius: "15px 15px 6px 6px", background: c }} />
              <div style={{ position: "absolute", left: 16, top: 63, width: 9, height: 41, borderRadius: 4, background: c }} />
              <div style={{ position: "absolute", left: 30, top: 63, width: 9, height: 41, borderRadius: 4, background: c }} />
              <div style={{ position: "absolute", left: 3, top: 23, width: 9, height: 33, borderRadius: 4, transform: "rotate(7deg)", background: c }} />
              <div style={{ position: "absolute", left: 44, top: 23, width: 9, height: 33, borderRadius: 4, transform: "rotate(-7deg)", background: c }} />
            </div>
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
