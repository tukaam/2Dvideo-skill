/**
 * Demo scene configuration for the /createv template.
 * `createv` overwrites this file for every new video, so this is just a
 * runnable example that exercises every palette / backdrop / gesture.
 *
 * Total: 1200 frames = 40s @ 30fps, 1080x1920 (9:16 vertical)
 */
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;
export const TOTAL_FRAMES = 1200;
export const SECONDS = 40;

/** Visual style preset (createv --style). See styles.mjs + src/style.ts. */
export type StyleId = "anime" | "inkwash" | "ukiyoe" | "riso" | "blueprint" | "newsprint";
export const STYLE: StyleId = "anime";

export type PaletteKey =
  | "sunset" | "pastel" | "midnight" | "cyber" | "monsoon"
  | "cafe" | "forest" | "candy" | "sand" | "mono";

export type BackdropKey =
  | "studio" | "room" | "city" | "transit" | "rooftop" | "space" | "grid" | "paper";

export type CameraMove = "push" | "pull" | "pan-left" | "pan-right" | "handheld" | "static";

export type Gesture = "idle" | "point" | "sip" | "wave" | "shrug" | "hold" | "think";

export type Focus = "meera" | "aryan" | "both" | "none";

export interface SceneEntry {
  id: string;
  name: string;
  /** Start time in seconds */
  startSeconds: number;
  /** Duration in seconds */
  durationSeconds: number;
  /** Voiceover + caption line (English, always shown) */
  voEn: string;
  /** Hindi voiceover line (used when the video is requested in Hindi) */
  voHi: string;
  /** Speaker tag */
  speaker: "ARYAN" | "MEERA";
  /** Caption colour hint */
  captionColor: "mint-cyan" | "pastel-yellow";
  /** SFX cue */
  sfx: string;
  /** Camera motion description (scene sheet / storyboard text) */
  camera: string;
  /** Master AI prompt for this scene */
  prompt: string;
  /** Negative prompt guardrails */
  negativePrompt: string;

  /* ---- visual direction (drives the animation) ---- */
  palette?: PaletteKey;
  backdrop?: BackdropKey;
  cameraMove?: CameraMove;
  focus?: Focus;
  gestureA?: Gesture;
  gestureM?: Gesture;
  aryanExpression?: "calm" | "smirk" | "glint" | "sip" | "chibi";
  meeraExpression?: "panic" | "focused" | "surprised" | "happy" | "calm";
  /** Optional on-screen label, e.g. "MYTH", "STEP 2" */
  label?: string;
  /** Narrative beat driving decor + VFX (hook, hard, cost, pause, shift, win, proof, scale, count, loop, truth, demo, ask) */
  role?: string;
  directing?: {shot:string;transition:string;intent:string};
  wordStarts?: Partial<Record<"en"|"hi",number[]>>;
}

export const getSceneFrameRange = (s: SceneEntry): [number, number] => [
  Math.round(s.startSeconds * FPS),
  Math.round((s.startSeconds + s.durationSeconds) * FPS),
];

export const isLoopZone = (s: SceneEntry, frame: number): boolean =>
  frame >= s.startSeconds * FPS + (s.durationSeconds * FPS - 15);

const scene = (
  n: number,
  name: string,
  start: number,
  voEn: string,
  voHi: string,
  speaker: "ARYAN" | "MEERA",
  extra: Partial<SceneEntry>
): SceneEntry => ({
  id: `Scene${String(n).padStart(2, "0")}`,
  name,
  startSeconds: start,
  durationSeconds: 4,
  voEn,
  voHi,
  speaker,
  captionColor: speaker === "ARYAN" ? "mint-cyan" : "pastel-yellow",
  sfx: "whoosh, chai clink",
  camera: extra.cameraMove ?? "push",
  prompt: "Aryan & Meera, 90s retro anime, Makoto Shinkai lighting, clean lineart, 9:16 vertical",
  negativePrompt: "no 3D CGI, no distorted hands, no extra limbs, no blurry lineart",
  ...extra,
});

export const SCENES: SceneEntry[] = [
  scene(1, "THE HOOK", 0, "You are making reels like a school exam.", "रील बनाना इम्तिहान नहीं है।", "MEERA", {
    palette: "candy", backdrop: "room", cameraMove: "handheld", focus: "meera",
    meeraExpression: "panic", gestureM: "wave", label: "HOOK",
  }),
  scene(2, "THE HARD WAY", 4, "Three hours per post. Every single day.", "हर पोस्ट में तीन घंटे।", "MEERA", {
    palette: "cafe", backdrop: "room", cameraMove: "push", focus: "meera",
    meeraExpression: "focused", gestureM: "think", label: "THE OLD WAY",
  }),
  scene(3, "THE COST", 8, "A hundred creators repeat the same mistake.", "सौ क्रिएटर वही गलती दोहराते हैं।", "MEERA", {
    palette: "monsoon", backdrop: "city", cameraMove: "pull", focus: "meera",
    meeraExpression: "panic", gestureM: "shrug",
  }),
  scene(4, "THE PAUSE", 12, "Stop. Chai first, then the fix.", "रुको। पहले चाय, फिर हल।", "ARYAN", {
    palette: "cafe", backdrop: "rooftop", cameraMove: "static", focus: "aryan",
    aryanExpression: "smirk", gestureA: "sip", label: "PAUSE",
  }),
  scene(5, "THE SHIFT", 16, "One template. Three minutes. Done.", "एक टेम्पलेट। तीन मिनट।", "ARYAN", {
    palette: "midnight", backdrop: "grid", cameraMove: "push", focus: "aryan",
    aryanExpression: "glint", gestureA: "point", label: "THE FIX",
  }),
  scene(6, "THE WIN", 20, "Same quality, ten times faster.", "वही क्वालिटी, दस गुना तेज़।", "MEERA", {
    palette: "pastel", backdrop: "studio", cameraMove: "push", focus: "meera",
    meeraExpression: "happy", gestureM: "hold",
  }),
  scene(7, "THE PROOF", 24, "Better output, less effort.", "बेहतर नतीजा, कम मेहनत।", "ARYAN", {
    palette: "sunset", backdrop: "studio", cameraMove: "pan-right", focus: "both",
    aryanExpression: "calm", gestureA: "point", meeraExpression: "happy",
  }),
  scene(8, "THE SCALE", 28, "Systems scale. Willpower does not.", "सिस्टम चलता है, इच्छाशक्ति नहीं।", "ARYAN", {
    palette: "forest", backdrop: "space", cameraMove: "pull", focus: "aryan",
    aryanExpression: "calm", gestureA: "hold",
  }),
  scene(9, "THE COUNTDOWN", 32, "Three, two, one — already published.", "तीन, दो, एक — पोस्ट हो गया।", "ARYAN", {
    palette: "cyber", backdrop: "grid", cameraMove: "handheld", focus: "aryan",
    aryanExpression: "glint", gestureA: "point",
  }),
  scene(10, "THE LOOP", 36, "Next time, start with the system.", "अगली बार सिस्टम से शुरू करो।", "ARYAN", {
    palette: "candy", backdrop: "room", cameraMove: "pull", focus: "both",
    aryanExpression: "chibi", gestureA: "wave", meeraExpression: "happy", gestureM: "wave",
  }),
];

export const SOCIAL = {graphics:false,voice:"en",pilot:false,captions:"en", safe:[17,6,6], overlay:false,loop:true};
