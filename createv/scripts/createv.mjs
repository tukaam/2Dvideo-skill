#!/usr/bin/env node
/**
 * createv.mjs — /createv scaffolder
 *
 * Usage:
 *   node scripts/createv.mjs "<TOPIC>" [--out <dir>] [--render] [--still]
 *                                         [--frames <n>] [--fps 30]
 *                                         [--width 1080] [--height 1920]
 *                                         [--lang en|hi] [--tts auto|kitten|sapi]
 *                                         [--dual-audio]
 *
 * What it does (deterministic, no network for content):
 *   1. Parses the topic into TOPIC (wasteful habit) + SMART ALTERNATIVE.
 *   2. Writes content/script.md  (Aryan & Meera banter; English subtitles).
 *   3. Writes content/scene-sheet.md (10 micro-scenes, 35-40s).
 *   4. Writes content/timeline.json + content/tasks.json.
 *   5. Scaffolds a complete Remotion project from ./template into <out>/.
 *   6. Generates src/scenesConfig.ts with English captions.
 *   7. Builds the voiceover with Kitten TTS 2 Pico (SAPI fallback), muxes audio.
 *   8. Optionally renders a still and/or the MP4.
 *
 * If run inside an existing node project (node_modules/remotion found by
 * walking up), it reuses those modules; otherwise it runs `npm install`.
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = path.resolve(__dirname, "..", "template");

// ---------------------------------------------------------------- args
function parseArgs(argv) {
  const args = { _: [], flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        args.flags[key] = next;
        i++;
      } else {
        args.flags[key] = true;
      }
    } else {
      args._.push(a);
    }
  }
  return args;
}

const argv = parseArgs(process.argv.slice(2));
const topicRaw = argv._.join(" ").trim();
if (!topicRaw) {
  console.error(
    'Usage: node scripts/createv.mjs "<TOPIC>" [--out <dir>] [--render] [--still] [--frames <n>]'
  );
  process.exit(1);
}

const fps = Number(argv.flags.fps) || 30;
const width = Number(argv.flags.width) || 1080;
const height = Number(argv.flags.height) || 1920;

// ---------------------------------------------------------------- helpers
function slugify(s) {
  return s
    .toLowerCase()
    .replace(/["'`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "video";
}

function shorten(s, max) {
  const clean = s.replace(/^["'\s]+|["'\s.]+$/g, "");
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

function splitTopic(t) {
  const clean = t.replace(/^["'\s]+|["'\s.]+$/g, "").trim();
  const vs = clean.split(/\s+vs\.?\s+/i);
  if (vs.length === 2) {
    return { waste: vs[0].trim(), alt: vs[1].trim(), clean };
  }
  return { waste: clean, alt: "the tools that already exist", clean };
}

function rs(dir, name) {
  return path.join(dir, name);
}

function ensureDir(d) {
  fs.mkdirSync(d, { recursive: true });
}

function copyDir(src, dest) {
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "out") continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function findNodeModules(start) {
  let dir = path.resolve(start);
  while (true) {
    if (fs.existsSync(path.join(dir, "node_modules", "remotion"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function run(cmd, cwd) {
  console.log(`\n> ${cmd}\n  (cwd: ${cwd})`);
  execSync(cmd, { cwd, stdio: "inherit", shell: true });
}

// ---------------------------------------------------------------- content model
function buildScenes(topic) {
  const { waste, alt, clean } = splitTopic(topic);
  const hookEn = shorten(clean, 62);
  const hookHi = /vs/i.test(clean)
    ? "मेहनत vs स्मार्ट तरीका — सच क्या है?"
    : "मेहनत ओवररेटेड है अगर आप मौजूद टूल्स भूल जाएं…";

  // 10 micro-scenes: 3,4,4,4,4,4,4,4,4,5 = 40s
  const defs = [
    ["Scene01", "THE HOOK", 0, 3, "MEERA", "pastel-yellow",
      hookEn,
      hookHi,
      "speed-line whoosh, paper rustle, coffee splash",
      "Rapid whip-pan, sudden freeze-frame on STOP banner",
      `Young Indian anime girl (Meera) mid-panic at a cluttered desk, papers flying, coffee tipping; 90s retro anime, Makoto Shinkai lighting, pastel/neon contrast, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted hands, no extra limbs, no blurry lineart"],
    ["Scene02", "THE HARD WAY", 3, 4, "MEERA", "pastel-yellow",
      `Grinding manually: ${shorten(waste, 46)} — every single day.`,
      "हर दिन वही मैनुअल मेहनत, वही थकान।",
      "typing clack, pen scribble, sigh, notification ping",
      "Close-up on hands typing, zoom out to stressed face",
      `Meera doing slow manual work at a messy desk, stress sweat-drops; 90s retro anime, Shinkai lighting, pastel/neon contrast, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted hands, no extra limbs, no blurry lineart"],
    ["Scene03", "HARD WAY x100", 7, 4, "MEERA", "pastel-yellow",
      "100 people repeat the same wasteful mistake.",
      "100 लोग वही बेकार गलती दोहराते हैं।",
      "crowd murmur, repetitive typing, distant chimes",
      "Zoom out to reveal 100+ identical stressed workers",
      `100+ diverse people in identical stressed poses repeating manual work, office grid; 90s retro anime, Shinkai lighting, pastel/neon contrast, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted limbs, no extra people, no inconsistent designs"],
    ["Scene04", "4TH-WALL PAUSE", 11, 4, "ARYAN", "mint-cyan",
      "Enough. Chai first, then the plan.",
      "बस। पहले चाय, फिर प्लान।",
      "chai cup clink, finger snap, soft sigh",
      "Aryan steps in, snaps fingers, sips chai, deadpan smirk",
      `Aryan (boy) with round silver glasses and sage-green jacket stepping in with a chai cup, calm smirk, finger snap; 90s retro anime, Shinkai lighting, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted glasses, no extra limbs, no blurry lineart"],
    ["Scene05", "SMART SHIFT", 15, 4, "ARYAN", "mint-cyan",
      `Use ${shorten(alt, 40)}. Work smart, not hard.`,
      "जो पहले से है वही इस्तेमाल करो। स्मार्ट बनो।",
      "digital whoosh, tablet click, soft chime",
      "Aryan gestures to a clean template interface, zoom-in",
      `Aryan pointing at a clean template/automation interface on a tablet, confident smirk; 90s retro anime, Shinkai lighting, pastel/neon contrast, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted tablet, no blurry text, no extra limbs"],
    ["Scene06", "INDIVIDUAL WIN", 19, 4, "MEERA", "pastel-yellow",
      "Save hours, money, and your sanity.",
      "घंटे, पैसे और शांति — सब बचाओ।",
      "clock ticking fast, chime, sigh of relief",
      "Close-up on phone showing '5 hrs saved', Meera smiling",
      `Meera relieved, checking a phone showing '5 hrs saved' sparkle, organized desk; 90s retro anime, Shinkai lighting, pastel/neon contrast, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted phone, no blurry text, no extra limbs"],
    ["Scene07", "CUSTOMER WIN", 23, 4, "ARYAN", "mint-cyan",
      "Customers get faster, cleaner results.",
      "ग्राहकों को तेज़, साफ़ नतीजे मिलते हैं।",
      "pop sound, happy emoji chime",
      "Split screen: polished smart result vs cluttered manual one",
      `Split screen: clean smart output vs messy manual output, happy customer; 90s retro anime, Shinkai lighting, pastel vs dark contrast, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted faces, no blurry text, no inconsistent lighting"],
    ["Scene08", "SYSTEM WIN", 27, 4, "ARYAN", "mint-cyan",
      "Shared tools: less waste, more energy.",
      "साझा टूल्स: कम बर्बादी, ज़्यादा ऊर्जा।",
      "energy wave whoosh, planet chime",
      "Wide shot of planet with glowing energy waves connecting devices",
      `Stylized planet orbited by glowing energy waves linking devices; 90s retro anime, Shinkai lighting, pastel teal/neon contrast, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted planet, no blurry energy waves"],
    ["Scene09", "COUNTDOWN SETUP", 31, 4, "ARYAN", "mint-cyan",
      "Seconds left… the tool is the hero!",
      "कुछ सेकंड बचे… टूल ही हीरो है!",
      "clock ticking, music swell, record scratch",
      "Close-up on Aryan, chai cup high, glasses glint, countdown",
      `Aryan raising chai cup, glasses glinting, big countdown numbers; 90s retro anime, Shinkai lighting, pastel/neon contrast, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted chai cup, no extra limbs, no blurry lineart"],
    ["Scene10", "LOOP & CHIBI", 35, 5, "ARYAN", "mint-cyan",
      "Next time, don't grind — use what exists.",
      "अगली बार मेहनत मत करो — जो है वही इस्तेमाल करो।",
      "laugh track, record scratch, chai clink, loop whoosh",
      "Chibi reaction, smooth loop back to Scene 01 hook",
      `Chibi Aryan laughing with chai cup, glasses pop, loop arrow to Scene 01; 90s retro anime, Shinkai lighting, pastel/neon contrast, clean lineart, 9:16 vertical`,
      "no 3D CGI, no distorted chibi, no extra limbs, no blurry lineart"],
  ];

  return defs.map((d) => {
    const [id, name, startSeconds, durationSeconds, speaker, captionColor, voEn, voHi, sfx, camera, prompt, negativePrompt] = d;
    return { id, name, startSeconds, durationSeconds, voEn, voHi, speaker, captionColor, sfx, camera, prompt, negativePrompt };
  });
}

// ---------------------------------------------------------------- generated scenesConfig.ts
function buildScenesConfigTs(scenes, meta) {
  const totalFrames = scenes.reduce((a, s) => a + s.durationSeconds * fps, 0);
  const scenesJson = JSON.stringify(scenes, null, 2);
  return `// AUTO-GENERATED by /createv for: ${meta.topic.replace(/\n/g, " ")}
// Do not edit by hand unless you know the scene shape.

export const WIDTH = ${width};
export const HEIGHT = ${height};
export const FPS = ${fps};
export const TOTAL_FRAMES = ${totalFrames};
export const SECONDS = ${Math.round(totalFrames / fps)};

export interface SceneEntry {
  id: string;
  name: string;
  startSeconds: number;
  durationSeconds: number;
  voEn: string;
  voHi: string;
  speaker: "ARYAN" | "MEERA";
  captionColor: "mint-cyan" | "pastel-yellow";
  sfx: string;
  camera: string;
  prompt: string;
  negativePrompt: string;
}

export const SCENES: SceneEntry[] = ${scenesJson};

export function getSceneFrameRange(scene: SceneEntry): [number, number] {
  return [scene.startSeconds * FPS, (scene.startSeconds + scene.durationSeconds) * FPS];
}

export function getSceneAtFrame(frame: number): SceneEntry | null {
  return (
    SCENES.find((s) => {
      const [start, end] = getSceneFrameRange(s);
      return frame >= start && frame < end;
    }) ?? null
  );
}

export function getSequenceDuration(): number {
  return TOTAL_FRAMES;
}

export function isLoopZone(frame: number): boolean {
  return frame >= TOTAL_FRAMES - 15;
}
`;
}

// ---------------------------------------------------------------- markdown writers
function buildScriptMd(topic, scenes) {
  const { waste, alt } = splitTopic(topic);
  const g = (id) => scenes.find((s) => s.id === id);
  const row = (label, en, hi) => `**${label}**\n- EN: ${en}\n- HI: ${hi}\n`;
  return `# /createv — Master Script

**Input topic:** ${topic}
**Wasteful habit:** ${waste}
**Smart alternative:** ${alt}

## Section 1 — Viral hooks & titles
1. (EN) Stop grinding the hard way when the tool already exists.
2. (EN) ${shorten(waste, 60)}? Here's the cheat code.
3. (HI) मेहनत ओवररेटेड है — यहाँ स्मार्ट तरीका है।
4. (HI) क्यों ${shorten(alt, 40)} नहीं इस्तेमाल करते?

## Section 2 — English voiceover (timestamps)
${scenes.map((s) => `- [${s.id}] ${s.startSeconds}s–${s.startSeconds + s.durationSeconds}s — **${s.speaker}**: ${s.voEn}`).join("\n")}

## Section 3 — Hindi/Hinglish voiceover
${scenes.map((s) => `- [${s.id}] — **${s.speaker}**: ${s.voHi}`).join("\n")}

## Section 5 — Hashtags
- EN: #shorts #productivity #lifehacks #smartwork #tools #anime
- HI: #शॉर्ट्स #प्रोडक्टिविटी #स्मार्टवर्क #हिंदी #टिप्स
`;
}

function buildSceneSheetMd(scenes) {
  const blocks = scenes.map((s) => {
    const startM = Math.floor(s.startSeconds / 60);
    const startS = String(s.startSeconds % 60).padStart(2, "0");
    const endT = s.startSeconds + s.durationSeconds;
    const endM = Math.floor(endT / 60);
    const endS = String(endT % 60).padStart(2, "0");
    return `### ${s.id}: ${s.name} (${startM}:${startS}–${endM}:${endS} | ${s.durationSeconds}.0s)
- **Voiceover / Audio Sync:** [${s.speaker}] ${s.voEn} / ${s.voHi} — *${s.sfx}*
- **Camera & Motion:** ${s.camera}
- **Master 2D Prompt:** ${s.prompt}
- **Negative Prompt:** ${s.negativePrompt}
`;
  });
  return `# /createv — Scene-by-Scene 2D Prompt Sheet\n\n${blocks.join("\n---\n\n")}`;
}

function buildTimeline(scenes) {
  return {
    fps,
    width,
    height,
    totalSeconds: scenes.reduce((a, s) => a + s.durationSeconds, 0),
    totalFrames: scenes.reduce((a, s) => a + s.durationSeconds * fps, 0),
    beats: scenes.map((s) => ({
      id: s.id,
      name: s.name,
      start: s.startSeconds,
      duration: s.durationSeconds,
      speaker: s.speaker,
      voEn: s.voEn,
      voHi: s.voHi,
    })),
  };
}

// ---------------------------------------------------------------- audio
/**
 * Per-scene TTS text.
 *  - `en`  : English voiceover (spoken verbatim).
 *  - `hi`  : Devanagari Hindi text (Kitten TTS 2 Pico speaks Hindi natively).
 *  - `hiRoman` : Hinglish transliteration — only used by the SAPI fallback,
 *                because stock Windows voices cannot read Devanagari.
 */
function ttsFor(scene, ctx) {
  const map = {
    Scene01: { en: ctx.hookEn, hiRoman: "Mehnat overrated hai agar aap maujood tools bhool jaayein." },
    Scene02: { en: "Grinding manually, every single day.", hiRoman: "Har din wahi manual mehnat, wahi thakaan." },
    Scene03: { en: "One hundred people repeat the same wasteful mistake.", hiRoman: "Sau log wahi bekaar galti dohraate hain." },
    Scene04: { en: "Enough. Chai first, then the plan.", hiRoman: "Bas. Pehle chai, phir plan." },
    Scene05: { en: "Use the tools that already exist. Work smart, not hard.", hiRoman: "Jo pehle se hai wahi istemaal karo. Smart bano." },
    Scene06: { en: "Save hours, money, and your sanity.", hiRoman: "Ghante, paise aur shaanti, sab bachao." },
    Scene07: { en: "Customers get faster, cleaner results.", hiRoman: "Graahkon ko tez, saaf nateeje milte hain." },
    Scene08: { en: "Shared tools. Less waste, more energy.", hiRoman: "Saajha tools. Kam barbaadi, zyada oorja." },
    Scene09: { en: "Seconds left. The tool is the hero!", hiRoman: "Kuch second bache. Tool hi hero hai!" },
    Scene10: { en: "Next time, don't grind. Use what exists.", hiRoman: "Agli baar mehnat mat karo. Jo hai wahi istemaal karo." },
  };
  const t = map[scene.id] || { en: scene.voEn, hiRoman: "Smart kaam karo, mehnat nahi." };
  return { en: t.en, hi: scene.voHi, hiRoman: t.hiRoman };
}

function buildAudioManifest(scenes, ctx) {
  return {
    lines: scenes.map((s) => {
      const t = ttsFor(s, ctx);
      return {
        id: s.id,
        start: s.startSeconds,
        speaker: s.speaker,
        enText: t.en,
        hiText: t.hi,
        hiRoman: t.hiRoman,
      };
    }),
  };
}

function tryRun(cmd, cwd) {
  try {
    run(cmd, cwd);
    return true;
  } catch (e) {
    console.log(`  ! command failed: ${cmd}`);
    return false;
  }
}

function ff(cmd, cwd) {
  // Prefer system ffmpeg, fall back to Remotion's bundled ffmpeg.
  if (tryRun(`ffmpeg ${cmd}`, cwd)) return true;
  return tryRun(`npx remotion ffmpeg ${cmd}`, cwd);
}

/**
 * Pick the spoken language. Default is English. If the topic explicitly names
 * a language ("in hindi", "hindi mein", "हिंदी में") we honour it. Subtitles
 * stay English in every case.
 */
const LANG_ALIASES = {
  en: "en", english: "en", angrezi: "en",
  hi: "hi", hindi: "hi", hindī: "hi", hinglish: "hi", हिंदी: "hi", हिन्दी: "hi",
};

function detectLang(topic, flagLang) {
  if (flagLang) {
    const hit = LANG_ALIASES[String(flagLang).toLowerCase()];
    if (hit) return hit;
    console.log(`  ! Unsupported --lang "${flagLang}" — falling back to English.`);
  }
  const t = topic.toLowerCase();
  if (/(\b|\W)(hindi|hinglish|hindī)(\b|\W)|हिंदी|हिन्दी/.test(t)) return "hi";
  return "en";
}

const LANG_META = {
  en: { code: "eng", label: "English", voiceNote: "English" },
  hi: { code: "hin", label: "Hindi", voiceNote: "Hindi" },
};

function pythonHasKitten() {
  const probes = ["python", "py"];
  for (const py of probes) {
    try {
      execSync(`${py} -c "import kittenml, soundfile"`, { stdio: "ignore" });
      return py;
    } catch {}
  }
  return null;
}

const KITTEN_PY = argv.flags.tts === "sapi" ? null : pythonHasKitten();

function buildAudio(outDir, lang) {
  const audioDir = rs(outDir, "audio");
  const linesDir = rs(audioDir, "lines");
  ensureDir(linesDir);
  const manifest = rs(rs(outDir, "content"), "audio_manifest.json");
  const trackOut = rs(audioDir, `${lang}_track.wav`);
  const wantTts = argv.flags.tts === "kitten" ? "kitten" : argv.flags.tts === "sapi" ? "sapi" : KITTEN_PY ? "kitten" : "sapi";

  // 1) voice lines
  if (wantTts === "kitten" && KITTEN_PY) {
    console.log(`      voice: Kitten TTS 2 Pico (KittenML/kitten-tts-2-pico, ${lang})`);
    const kit = rs(__dirname, "kitten_tts.py");
    const ok = tryRun(
      `${KITTEN_PY} "${kit}" --manifest "${manifest}" --out-dir "${linesDir}" --lang ${lang}`,
      outDir
    );
    if (!ok) console.log("      ! Kitten TTS failed — falling back to SAPI");
  }

  const linePrefix = `${lang}_Scene`;
  const haveLines = fs.existsSync(linesDir) && fs.readdirSync(linesDir).some((f) => f.startsWith(linePrefix) && f.endsWith(".wav"));
  if (!haveLines && process.platform === "win32") {
    console.log(`      voice: Windows SAPI fallback (${lang})`);
    const ps = rs(__dirname, "synth_sapi.ps1");
    tryRun(
      `powershell -NoProfile -ExecutionPolicy Bypass -File "${ps}" -Manifest "${manifest}" -OutDir "${linesDir}" -Lang ${lang}`,
      outDir
    );
  }
  if (wantTts === "kitten" && argv.flags["tts-strict"] === true && !haveLines) {
    console.log("      ! --tts-strict set but no Kitten lines were produced");
  }

  // 2) music bed + SFX + placement
  const mixer = rs(__dirname, "mix_audio.py");
  const args = `--manifest "${manifest}" --lines-dir "${linesDir}" --lang ${lang} --out "${trackOut}"`;
  const mixed =
    tryRun(`python "${mixer}" ${args}`, outDir) ||
    tryRun(`py "${mixer}" ${args}`, outDir);

  return mixed && fs.existsSync(trackOut);
}

function muxAudio(outDir, lang, wantDual) {
  const outSub = rs(outDir, "out");
  const silent = rs(outSub, "video_silent.mp4");
  const track = rs(rs(outDir, "audio"), `${lang}_track.wav`);
  if (!fs.existsSync(silent) || !fs.existsSync(track)) return false;

  const meta = LANG_META[lang] || LANG_META.en;
  const mainOut = rs(outSub, "video.mp4");

  const ok = ff(
    `-y -hide_banner -loglevel error -i "${silent}" -i "${track}" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -metadata:s:a:0 language=${meta.code} -shortest "${mainOut}"`,
    outDir
  );
  if (!ok) return false;

  // Optional legacy dual-audio deliverable (both tracks, English default).
  if (wantDual) {
    const other = lang === "en" ? "hi" : "en";
    const otherTrack = rs(rs(outDir, "audio"), `${other}_track.wav`);
    if (fs.existsSync(otherTrack)) {
      const mkv = rs(outSub, "video_dual_audio.mkv");
      const tracks = lang === "en" ? [track, otherTrack] : [otherTrack, track];
      ff(
        `-y -hide_banner -loglevel error -i "${silent}" -i "${tracks[0]}" -i "${tracks[1]}" -map 0:v:0 -map 1:a:0 -map 2:a:0 -c:v copy -c:a aac -b:a 192k -metadata:s:a:0 language=eng -metadata:s:a:0 title="English" -metadata:s:a:1 language=hin -metadata:s:a:1 title="Hindi" -shortest "${mkv}"`,
        outDir
      );
    } else {
      console.log(`  ! dual-audio skipped: ${other} track not built (pass --dual-audio-langs en,hi)`);
    }
  }
  return true;
}

// ---------------------------------------------------------------- main
const topic = topicRaw;
const slug = argv.flags.slug || slugify(topic);
const outDir = path.resolve(process.cwd(), argv.flags.out || path.join("out", slug));

console.log(`\n=== /createv ===`);
console.log(`topic : ${topic}`);
console.log(`slug  : ${slug}`);
console.log(`out   : ${outDir}`);

// 1) scaffold from template
if (fs.existsSync(outDir) && fs.readdirSync(outDir).length > 0) {
  console.log(`\n[1/6] Output dir exists — reusing.`);
} else {
  console.log(`\n[1/6] Copying template → ${outDir}`);
}
copyDir(TEMPLATE_DIR, outDir);

// 2) build content
const scenes = buildScenes(topic);
const meta = { topic };

// 3) write content files
console.log(`[2/6] Writing content/`);
const contentDir = rs(outDir, "content");
ensureDir(contentDir);
fs.writeFileSync(rs(contentDir, "script.md"), buildScriptMd(topic, scenes), "utf8");
fs.writeFileSync(rs(contentDir, "scene-sheet.md"), buildSceneSheetMd(scenes), "utf8");
fs.writeFileSync(rs(contentDir, "timeline.json"), JSON.stringify(buildTimeline(scenes), null, 2), "utf8");
fs.writeFileSync(
  rs(contentDir, "tasks.json"),
  JSON.stringify(
    {
      slug,
      topic,
      status: "built",
      createdAt: new Date().toISOString(),
      scenes: scenes.length,
      durationSeconds: scenes.reduce((a, s) => a + s.durationSeconds, 0),
    },
    null,
    2
  ),
  "utf8"
);

// audio manifest (TTS text + scene start times for EN and HI tracks)
const split = splitTopic(topic);
let hookEn = split.clean.length <= 90 ? split.clean : "Hard work is overrated when you ignore tools that already exist";
hookEn = hookEn.replace(/[.…]+$/u, "") + ".";
fs.writeFileSync(
  rs(contentDir, "audio_manifest.json"),
  JSON.stringify(buildAudioManifest(scenes, { hookEn }), null, 2),
  "utf8"
);

// 4) generate scenesConfig.ts
console.log(`[3/6] Generating src/scenesConfig.ts`);
ensureDir(rs(outDir, "src"));
fs.writeFileSync(rs(rs(outDir, "src"), "scenesConfig.ts"), buildScenesConfigTs(scenes, meta), "utf8");

// 5) ensure modules
console.log(`[4/6] Checking dependencies…`);
const rootWithModules = findNodeModules(outDir);
if (!rootWithModules) {
  console.log(`      No node_modules found above output — running npm install.`);
  try {
    run("npm install --no-audit --no-fund", outDir);
  } catch (e) {
    console.log("      npm install warned; attempting esbuild postinstall…");
    try {
      run("node node_modules/esbuild/install.js", outDir);
    } catch {}
  }
} else {
  console.log(`      Reusing node_modules from: ${rootWithModules}`);
}

// 6) render
const wantStill = argv.flags.still === true;
const wantRender = argv.flags.render === true;
const frames = argv.flags.frames;

// Run remotion from the nearest project that has node_modules, pointing at
// the generated entry via a relative path. Falls back to the out dir itself.
const moduleRoot = findNodeModules(outDir) || outDir;
const posix = (p) => p.replace(/\\/g, "/");
const relEntry = posix(path.relative(moduleRoot, rs(rs(outDir, "src"), "index.tsx")));
const outSub = rs(outDir, "out");
ensureDir(outSub);
const relStill = posix(path.relative(moduleRoot, rs(outSub, "still.png")));
const relSilent = posix(path.relative(moduleRoot, rs(outSub, "video_silent.mp4")));

// 5) build the audio track for the chosen language (English by default)
const lang = detectLang(topic, argv.flags.lang);
const wantDual = argv.flags["dual-audio"] === true;
console.log(`\n[5/7] Building ${LANG_META[lang].label} audio track…`);
let audioOk = false;
if (argv.flags.audio !== false) {
  audioOk = buildAudio(outDir, lang);
  if (audioOk && wantDual) buildAudio(outDir, lang === "en" ? "hi" : "en");
  console.log(audioOk ? `      audio ready ✓ (${LANG_META[lang].label})` : `      audio skipped/failed — video will be silent`);
}

if (wantStill) {
  console.log(`[6/7] Rendering still…`);
  const frame = Number(argv.flags.frame) || 45;
  run(
    `npx remotion still "${relEntry}" MyComposition "${relStill}" --frame=${frame} --overwrite`,
    moduleRoot
  );
}

if (wantRender) {
  console.log(`[7/7] Rendering MP4…`);
  const frameArg = frames ? ` --frames=${frames}` : "";
  run(
    `npx remotion render "${relEntry}" MyComposition "${relSilent}" --image-format jpeg --codec h264 --crf 18 --overwrite${frameArg}`,
    moduleRoot
  );

  if (audioOk && muxAudio(outDir, lang, wantDual)) {
    console.log(`      muxed ${LANG_META[lang].label} audio → out/video.mp4`);
    if (wantDual) console.log(`      dual-audio version → out/video_dual_audio.mkv`);
  } else {
    fs.copyFileSync(rs(outSub, "video_silent.mp4"), rs(outSub, "video.mp4"));
    console.log(`      no audio — wrote silent video.mp4`);
  }
}

console.log(`\n✓ Done. Project: ${outDir}`);
console.log(`  • content/script.md`);
console.log(`  • content/scene-sheet.md`);
console.log(`  • content/timeline.json`);
console.log(`  • content/audio_manifest.json`);
console.log(`  • src/scenesConfig.ts`);
if (wantStill) console.log(`  • out/still.png`);
if (wantRender) {
  console.log(`  • out/video.mp4 (${LANG_META[lang].label} audio · English subtitles)`);
  if (audioOk && wantDual) console.log(`  • out/video_dual_audio.mkv (EN + HI audio tracks)`);
}
console.log(`\nRender manually with:\n  cd "${outDir}"\n  npx remotion render src/index.tsx MyComposition out/video_silent.mp4`);
process.exit(0);
