/**
 * Scene configuration for the anime-style YouTube Short.
 * Total: 1200 frames = 40s @ 30fps, 1080x1920 (9:16 vertical)
 */
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;
export const TOTAL_FRAMES = 1200;
export const SECONDS = 40;

export type SceneId =
  | "Scene01" | "Scene02" | "Scene03" | "Scene04" | "Scene05"
  | "Scene06" | "Scene07" | "Scene08" | "Scene09" | "Scene10";

export interface SceneEntry {
  id: SceneId;
  name: string;
  /** Start time in seconds */
  startSeconds: number;
  /** Duration in seconds */
  durationSeconds: number;
  /** Voiceover line (English) */
  voEn: string;
  /** Voiceover line (Hindi/Hinglish) */
  voHi: string;
  /** Speaker tag */
  speaker: "ARYAN" | "MEERA";
  /** Caption color hint */
  captionColor: "mint-cyan" | "pastel-yellow";
  /** SFX cue */
  sfx: string;
  /** Camera motion hint */
  camera: string;
  /** Master AI prompt for this scene */
  prompt: string;
  /** Negative prompt guardrails */
  negativePrompt: string;
}

/**
 * Scene entries — every micro-scene mapped to exact seconds.
 * Frame duration = seconds * 30.
 */
export const SCENES: SceneEntry[] = [
  {
    id: "Scene01",
    name: "THE HOOK",
    startSeconds: 0,
    durationSeconds: 3,
    voEn: "Stop making posts like you're in a school exam!",
    voHi: "क्या कर रही है? यह कैसे बनाया?",
    speaker: "MEERA",
    captionColor: "pastel-yellow",
    sfx: "speed-line whoosh, paper rustle, coffee splash",
    camera: "Rapid whip-pan, sudden freeze-frame on STOP banner",
    prompt: "Young Indian anime girl (Meera), wavy dark hair + pastel yellow hairclip, cream-lavender cardigan over white top, holding laptop, papers flying, coffee cup tipped, 90s retro anime aesthetic, Makoto Shinkai lighting, soft volumetric light beams, pastel/neon contrast, clean lineart, expressive panic face, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted hands, no extra limbs, no blurry lineart, no realistic photo",
  },
  {
    id: "Scene02",
    name: "THE HARD WAY",
    startSeconds: 3,
    durationSeconds: 4,
    voEn: "Title... then design... then invoice... then save... then repeat.",
    voHi: "टाइटल... फिर डिज़ाइन... फिर इनवॉइस... फिर सेव... फिर दोहराएं।",
    speaker: "MEERA",
    captionColor: "pastel-yellow",
    sfx: "typing clack, pen scribble, sigh, notification ping",
    camera: "Close-up on hands typing, then zoom out to stressed face",
    prompt: "Young Indian anime girl (Meera), shoulder-length dark wavy hair, expressive dark brown eyes, cream-lavender cardigan over white top, holding laptop, stressed face, sweat-drops on forehead, 90s retro anime aesthetic, Makoto Shinkai lighting, soft volumetric light beams, vibrant pastel and neon contrast, clean lineart, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted hands, no extra limbs, no blurry lineart, no realistic photo",
  },
  {
    id: "Scene03",
    name: "HARD WAY X100",
    startSeconds: 7,
    durationSeconds: 4,
    voEn: "100 people doing the same wasteful mistake every day.",
    voHi: "100 लोग हर रोज़ यही गलती करते हैं।",
    speaker: "MEERA",
    captionColor: "pastel-yellow",
    sfx: "crowd murmur, repetitive typing, distant notification chimes",
    camera: "Zoom out to reveal 100+ identical stressed workers",
    prompt: "100+ diverse people all in identical poses doing manual design/invoice work, office desks, laptops, papers flying, 90s retro anime aesthetic, Makoto Shinkai lighting, soft volumetric light beams, vibrant pastel and neon contrast, clean lineart, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted limbs, no extra people, no inconsistent character designs, no blurry lineart",
  },
  {
    id: "Scene04",
    name: "4TH WALL PAUSE",
    startSeconds: 11,
    durationSeconds: 4,
    voEn: "Enough! Chai first, then the plan.",
    voHi: "बस बहुत हो गया! पहले चाय, फिर प्लान।",
    speaker: "ARYAN",
    captionColor: "mint-cyan",
    sfx: "chai cup clink, finger snap, soft sigh",
    camera: "Aryan steps in, snaps fingers, sips chai, deadpan smirk",
    prompt: "Aryan (boy), messy jet-black hair with brown highlights, thin round silver glasses, oversized sage-green jacket over black tee, holding warm white ceramic chai cup, calm smirk, 90s retro anime aesthetic, Makoto Shinkai lighting, soft volumetric light beams, vibrant pastel and neon contrast, clean lineart, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted glasses, no extra limbs, no blurry lineart, no realistic photo",
  },
  {
    id: "Scene05",
    name: "SMART SHIFT",
    startSeconds: 15,
    durationSeconds: 4,
    voEn: "Stop the chaos. Use smart templates and AI workflows.",
    voHi: "अराजकता बंद करो। स्मार्ट टेम्पलेट और AI वर्कफ़्लो का इस्तेमाल करो।",
    speaker: "ARYAN",
    captionColor: "mint-cyan",
    sfx: "digital whoosh, tablet click, soft chime",
    camera: "Aryan gestures to tablet showing template interface",
    prompt: "Aryan pointing confidently at tablet showing clean template interface, 90s retro anime aesthetic, Makoto Shinkai lighting, soft volumetric light beams, vibrant pastel and neon contrast, clean lineart, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted tablet, no extra limbs, no blurry text, no inconsistent character design",
  },
  {
    id: "Scene06",
    name: "INDIVIDUAL WIN",
    startSeconds: 19,
    durationSeconds: 4,
    voEn: "I saved 5 hours this week! No more stress.",
    voHi: "मैंने इस हफ्ते 5 घंटे बचाए! अब कोई तनाव नहीं।",
    speaker: "MEERA",
    captionColor: "pastel-yellow",
    sfx: "clock ticking fast, chime, sigh of relief",
    camera: "Close-up on phone showing '5 hrs saved' graphic",
    prompt: "Meera checking phone showing '5 hrs saved' graphic, smiling, relaxed posture, holding chai cup, clean organized desk, 90s retro anime aesthetic, Makoto Shinkai lighting, soft volumetric light beams, vibrant pastel and neon contrast, clean lineart, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted phone, no extra limbs, no blurry text, no inconsistent character design",
  },
  {
    id: "Scene07",
    name: "CUSTOMER/SOCIETY WIN",
    startSeconds: 23,
    durationSeconds: 4,
    voEn: "Customers get better quality, less clutter, happier users.",
    voHi: "ग्राहकों को बेहतर गुणवत्ता, कम अव्यवस्था, खुश उपयोगकर्ता।",
    speaker: "ARYAN",
    captionColor: "mint-cyan",
    sfx: "pop sound, happy emoji animation, soft chime",
    camera: "Split screen: polished vs cluttered version side by side",
    prompt: "Split screen showing polished social post vs cluttered old version, happy customer, 90s retro anime aesthetic, Makoto Shinkai lighting, soft volumetric light beams, vibrant pastel and neon contrast, clean lineart, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted faces, no extra people, no blurry text, no inconsistent lighting",
  },
  {
    id: "Scene08",
    name: "SYSTEM/PLANET WIN",
    startSeconds: 27,
    durationSeconds: 4,
    voEn: "System wins: shared energy, less waste, higher efficiency.",
    voHi: "सिस्टम जीतता है: साझा ऊर्जा, कम बर्बादी, अधिक दक्षता।",
    speaker: "ARYAN",
    captionColor: "mint-cyan",
    sfx: "energy wave whoosh, planet icon animation, soft chime",
    camera: "Wide shot of stylized planet with glowing energy waves",
    prompt: "Stylized planet with glowing energy waves connecting devices, soft volumetric light beams, vibrant pastel and neon contrast, clean lineart, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted planet, no extra devices, no blurry energy waves",
  },
  {
    id: "Scene09",
    name: "COUNTDOWN SETUP",
    startSeconds: 31,
    durationSeconds: 4,
    voEn: "Only 4 more seconds... my template is the hero!",
    voHi: "बस 4 सेकंड बचे हैं... अगली बार मेरा टेम्पलेट हीरो है!.",
    speaker: "ARYAN",
    captionColor: "mint-cyan",
    sfx: "clock ticking, music swell, record scratch",
    camera: "Close-up on Aryan, chai cup high, glasses glinting",
    prompt: "Aryan holding chai cup high, glasses glinting, deadpan smirk, countdown timer showing 4...3...2...1, 90s retro anime aesthetic, Makoto Shinkai lighting, soft volumetric light beams, vibrant pastel and neon contrast, clean lineart, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted chai cup, no extra limbs, no blurry lineart",
  },
  {
    id: "Scene10",
    name: "LOOP & CHIBI REACTION",
    startSeconds: 35,
    durationSeconds: 5,
    voEn: "Next time, I'm not the hero — my template is!",
    voHi: "अगली बार मैं हीरो नहीं हूं — मेरा टेम्पलेट हीरो है!",
    speaker: "ARYAN",
    captionColor: "mint-cyan",
    sfx: "laugh track, record scratch, chai cup clink, loop whoosh",
    camera: "Chibi reaction, smooth loop back to Scene 01 hook",
    prompt: "Chibi Aryan laughing, glasses popping up, holding chai cup, smooth loop arrow connecting to Scene 01 hook, 90s retro anime aesthetic, Makoto Shinkai lighting, soft volumetric light beams, vibrant pastel and neon contrast, clean lineart, 9:16 vertical",
    negativePrompt: "no 3D CGI render, no distorted chibi, no extra limbs, no blurry lineart",
  },
];

/**
 * Get the frame range [startFrame, endFrame] for a scene.
 */
export function getSceneFrameRange(scene: SceneEntry): [number, number] {
  const startFrame = scene.startSeconds * FPS;
  const endFrame = (scene.startSeconds + scene.durationSeconds) * FPS;
  return [startFrame, endFrame];
}

/**
 * Get scene active at a given frame.
 */
export function getSceneAtFrame(frame: number): SceneEntry | null {
  const scene = SCENES.find((s) => {
    const [start, end] = getSceneFrameRange(s);
    return frame >= start && frame < end;
  });
  return scene ?? null;
}

/**
 * Total sequence duration in frames.
 */
export function getSequenceDuration(): number {
  return TOTAL_FRAMES;
}

/**
 * Is this the last 15 frames (loop-back zone)?
 */
export function isLoopZone(frame: number): boolean {
  return frame >= TOTAL_FRAMES - 15;
}
