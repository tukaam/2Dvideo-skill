#!/usr/bin/env node
import {budgets, placements, schedule, direction, subtitles} from "./social.mjs";
/**
 * createv.mjs — /createv scaffolder
 *
 * Usage:
 *   node scripts/createv.mjs "<TOPIC>" [--out <dir>] [--render] [--still]
 *                                         [--frames <n>] [--fps 30]
 *                                         [--width 1080] [--height 1920]
 *                                         [--lang en|hi] [--tts auto|kitten|sapi]
 *                                         [--dual-audio] [--seconds 60]
 *                                         [--style anime|inkwash|ukiyoe|riso|blueprint|newsprint]
 *
 * What it does (deterministic, no network for content):
 *   1. Parses the topic into a story brief and picks a genre (or takes --genre).
 *   2. Picks the visual style (--style, default anime): its palette family, its
 *      backdrops and its art direction are what the rest of the sheet uses.
 *   3. Writes content/script.md  (Aryan & Meera banter; English subtitles).
 *   4. Writes content/scene-sheet.md (4 s shots, 60 s+ total, layered prompts,
 *      per-shot timing sheet).
 *   5. Writes content/timeline.json + content/tasks.json.
 *   6. Scaffolds a complete Remotion project from ./template into <out>/.
 *   7. Generates src/scenesConfig.ts with English captions + the layer stack.
 *   8. Builds the voiceover with Kitten TTS 2 Pico (SAPI fallback), muxes audio.
 *   9. Optionally renders a still and/or the MP4.
 *
 * If run inside an existing node project (node_modules/remotion found by
 * walking up), it reuses those modules; otherwise it runs `npm install`.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { STYLES, DEFAULT_STYLE, resolveStyle, styleList } from "../styles.mjs";
import {
  DEFAULT_CAST,
  parseLookDescription,
  resolveCast,
  buildCastConfigTs,
  castHelp,
  castPromptLine,
  castSummary,
  splitCombinedCast,
} from "./cast.mjs";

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

function usage() {
  console.log(
    [
      'Usage: node scripts/createv.mjs "<TOPIC>" [options]',
      "",
      "Core:",
      "  --out <dir>            where the project is written (default ./out/<slug>)",
      "  --style <id|slug>      visual style preset (see below)",
      "  --seconds <n>          minimum length, 4 s shots (default 60 -> 15 shots)",
      "  --genre <name>         explainer | comparison | listicle | story | myth | promo | motivation | quote",
      "  --anim <mode>          smooth | twos | threes | auto  (drawing rate for the cast)",
      "  --all-cast             keep Aryan and Meera in every shot (no graphic-only beats)",
      "  --lang <en|hi>         voiceover language; subtitles are always English",
      "  --tts <auto|kitten|sapi>  voice engine",
      "  --dual-audio           add a second audio track (EN + HI) as video_dual_audio.mkv",
      "  --render               render the full MP4 (60 s+); --frames 0-90 for a draft",
      "  --still --frame <n>    render one look-proof frame to out/still.png",
      "  --no-audio             scaffold without building the voiceover (fast, for drafts + tests)",
      "  --no-install           never run npm install (CI, tests, or when node_modules already exists)",
      "  --theme <name> --palette <key> --backdrop <key>   override the look for every shot",
      "  --list-styles          print the style presets and exit",
      "",
      castHelp(),
      "",
      "Styles:",
      styleList(),
    ].join("\n")
  );
}

if (argv.flags.help === true || argv.flags.h === true) {
  usage();
  process.exit(0);
}
if (argv.flags["list-styles"] === true) {
  console.log(styleList());
  process.exit(0);
}
if (!topicRaw) {
  usage();
  process.exit(1);
}

/* Visual style: one preset per video, chosen by id, Lemo-Opuscar slug or alias.
   `anime` is the house look; the others borrow a library style as a treatment. */
const style = resolveStyle(argv.flags.style ?? argv.flags.skin);
if (!style) {
  console.error(`Unknown --style "${argv.flags.style ?? argv.flags.skin}".`);
  console.error("Styles:\n" + styleList());
  process.exit(1);
}

const fps = Number(argv.flags.fps) || 30;
const width = Number(argv.flags.width) || 1080;
const height = Number(argv.flags.height) || 1920;

/* ------------------------------------------------- per-video cast resolution
   Aryan and Meera are recurring roles, not frozen designs. Flags restyle them
   for this video; re-running without cast flags reuses content/cast.json of the
   existing project; otherwise the house defaults apply. */
function castFromInputs(outDir) {
  const flags = argv.flags;
  const overrides = { aryan: {}, meera: {} };
  const sources = { aryan: [], meera: [] };
  const warnings = [];
  let anyFlag = false;

  const applyText = (who, text) => {
    const raw = String(text || "").trim();
    if (!raw) return;
    anyFlag = true;
    sources[who].push(raw);
    if (raw.startsWith("{")) {
      try {
        const obj = JSON.parse(raw);
        const part = who === "both" ? obj : obj[who] || obj;
        if (part && typeof part === "object") {
          Object.assign(overrides[who], part);
          return;
        }
      } catch (e) {
        warnings.push(`${who}: could not parse JSON (${e.message}) — parsed as text instead`);
      }
    }
    const parsed = parseLookDescription(who, raw);
    if (!parsed.matched) {
      warnings.push(`${who}: recognised no look field in "${shorten(raw, 48)}" — see references/cast-bible.md for field names`);
    }
    Object.assign(overrides[who], parsed.look);
  };

  if (typeof flags["cast-aryan"] === "string") applyText("aryan", flags["cast-aryan"]);
  if (typeof flags["cast-meera"] === "string") applyText("meera", flags["cast-meera"]);
  if (typeof flags.cast === "string") {
    anyFlag = true;
    const split = splitCombinedCast(flags.cast);
    split.aryan.forEach((chunk) => applyText("aryan", chunk));
    split.meera.forEach((chunk) => applyText("meera", chunk));
    split.unassigned.forEach((chunk) => {
      applyText("aryan", chunk);
      applyText("meera", chunk);
    });
  }
  if (typeof flags["cast-file"] === "string") {
    anyFlag = true;
    const file = path.resolve(process.cwd(), flags["cast-file"]);
    if (!fs.existsSync(file)) {
      console.error(`--cast-file not found: ${file}`);
      process.exit(1);
    }
    try {
      const obj = JSON.parse(fs.readFileSync(file, "utf8"));
      for (const who of ["aryan", "meera"]) {
        const part = obj[who] || obj[who === "aryan" ? "host" : "cohost"];
        if (typeof part === "string") applyText(who, part);
        else if (part && typeof part === "object") {
          Object.assign(overrides[who], part);
          sources[who].push(`from ${flags["cast-file"]}`);
        }
      }
    } catch (e) {
      console.error(`--cast-file is not valid JSON: ${e.message}`);
      process.exit(1);
    }
  }

  const existing = path.join(outDir, "content", "cast.json");
  if (!anyFlag && fs.existsSync(existing)) {
    try {
      const prev = JSON.parse(fs.readFileSync(existing, "utf8"));
      if (prev && prev.cast) {
        for (const who of ["aryan", "meera"]) if (prev.cast[who]) Object.assign(overrides[who], prev.cast[who]);
        for (const who of ["aryan", "meera"]) {
          if (Array.isArray(prev.sources && prev.sources[who])) sources[who].push(...prev.sources[who]);
        }
      }
    } catch {}
  }

  const resolved = resolveCast(overrides);
  warnings.push(...resolved.warnings);
  const cast = resolved.cast;
  /* Human-readable provenance: does this cast differ from the house look? */
  const changed = ["aryan", "meera"].filter((who) =>
    Object.keys(DEFAULT_CAST[who]).some((k) => DEFAULT_CAST[who][k] !== cast[who][k])
  );
  return { cast, sources, warnings, changed, overridden: anyFlag };
}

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

// Kitten TTS 2 Pico speaks English at roughly 15 characters per second. Keep
// every line inside its scene's voice window so nothing has to be time-stretched
// (rushed audio) or clipped (cut words) at mix time.
const CHARS_PER_SECOND = 15;

function lineBudget(durationSeconds, marginSeconds = 0.4) {
  return Math.max(12, Math.floor((durationSeconds - marginSeconds) * CHARS_PER_SECOND));
}

function fitLine(text, durationSeconds, marginSeconds = 0.4) {
  const budget = lineBudget(durationSeconds, marginSeconds);
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= budget) return clean;
  const cut = clean.slice(0, budget + 1);
  const atWord = cut.includes(" ") ? cut.slice(0, cut.lastIndexOf(" ")) : cut;
  return atWord.replace(/[,;:\-–—]+$/, "").replace(/\.$/, "") + ".";
}

/**
 * Join whole sentences and drop any that do not fit. This never leaves a
 * half-sentence like "…same office. Every." on screen.
 */
function composeLine(parts, durationSeconds, marginSeconds = 0.4) {
  const budget = lineBudget(durationSeconds, marginSeconds);
  const sentences = parts
    .map((p) => String(p).replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((p) => (/[.!?…]$/.test(p) ? p : `${p}.`))
    .join(" ")
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
  const kept = [];
  let len = 0;
  for (const s of sentences) {
    const next = kept.length ? len + 1 + s.length : s.length;
    if (next > budget) break;
    kept.push(s);
    len = next;
  }
  if (kept.length) return kept.join(" ");
  return fitLine(sentences[0] || "", durationSeconds);
}

function headWords(s, n) {
  return String(s).replace(/\s+/g, " ").trim().split(" ").slice(0, n).join(" ");
}

function tailWords(s, n) {
  const words = String(s).replace(/\s+/g, " ").trim().split(" ");
  return words.slice(Math.max(0, words.length - n)).join(" ");
}

/** Punchy hook: keep the contrast ("X vs. Y") instead of truncating mid-sentence. */
function buildHook(clean, durationSeconds) {
  const budget = lineBudget(durationSeconds) - 2;
  const sides = clean.split(/\s+vs\.?\s+/i);
  if (sides.length === 2) {
    const a = headWords(sides[0], 4);
    const b = tailWords(sides[1], 4);
    let hook = `${a} vs. ${b}`;
    if (hook.length > budget) hook = `${headWords(sides[0], 3)} vs. ${tailWords(sides[1], 3)}`;
    return hook;
  }
  const words = clean.split(" ");
  let out = "";
  for (const w of words) {
    const next = out ? `${out} ${w}` : w;
    if (next.length > budget) break;
    out = next;
  }
  if (!out) out = clean.slice(0, budget);
  return out.replace(/[,;:\-–—]+$/, "");
}

// ---------------------------------------------------------------- genres
/**
 * Any 2D video, not one fixed script. A genre picks the beat structure and the
 * copy; every beat also carries its own palette, backdrop, camera move and
 * character motion, so the visuals change scene to scene.
 */
const LOOKS = {
  hook:  { palette: "candy",   backdrop: "room",    focus: "both",   cameraMove: "handheld",  aExpr: "smirk", mExpr: "panic",   gA: "idle",  gM: "wave" },
  hard:  { palette: "cafe",    backdrop: "room",    focus: "meera",  cameraMove: "push",      mExpr: "focused", gM: "think" },
  cost:  { palette: "monsoon", backdrop: "city",    focus: "meera",  cameraMove: "pull",      mExpr: "surprised", gM: "shrug" },
  pause: { palette: "cafe",    backdrop: "rooftop", focus: "aryan",  cameraMove: "static",    aExpr: "smirk", gA: "sip" },
  shift: { palette: "midnight",backdrop: "grid",    focus: "aryan",  cameraMove: "push",      aExpr: "glint", gA: "point" },
  win:   { palette: "pastel",  backdrop: "studio",  focus: "meera",  cameraMove: "push",      mExpr: "happy", gM: "hold" },
  proof: { palette: "sunset",  backdrop: "studio",  focus: "both",   cameraMove: "pan-right", aExpr: "calm", gA: "point", mExpr: "happy" },
  scale: { palette: "forest",  backdrop: "space",   focus: "aryan",  cameraMove: "pull",      aExpr: "calm", gA: "hold" },
  count: { palette: "cyber",   backdrop: "grid",    focus: "aryan",  cameraMove: "handheld",  aExpr: "glint", gA: "point" },
  loop:  { palette: "candy",   backdrop: "room",    focus: "both",   cameraMove: "pull",      aExpr: "chibi", gA: "wave", mExpr: "happy", gM: "wave" },
  truth: { palette: "pastel",  backdrop: "paper",   focus: "meera",  cameraMove: "push",      mExpr: "surprised", gM: "point" },
  demo:  { palette: "cyber",   backdrop: "studio",  focus: "aryan",  cameraMove: "pan-left",  aExpr: "smirk", gA: "hold" },
  ask:   { palette: "sand",    backdrop: "rooftop", focus: "both",   cameraMove: "push",      aExpr: "calm", gA: "shrug", mExpr: "focused", gM: "think" },
};

/**
 * Beats that land harder without the cast: a countdown, a bar chart, a "MYTH"
 * stamp. Those shots are built by KineticScene as motion design, so the video
 * changes texture instead of holding two people on screen for a minute. The
 * cast is still the host of every video; these are accents. `--all-cast` turns
 * them off.
 */
const CAST_FREE_ROLES = ["proof", "count", "truth"];

const GENRES = {
  comparison: {
    roles: ["hook", "hard", "cost", "pause", "shift", "win", "proof", "scale", "count", "loop"],
    names: ["THE HOOK", "THE HARD WAY", "HARD WAY x100", "THE PAUSE", "THE SMART SHIFT", "THE WIN", "THE PROOF", "THE SCALE", "THE COUNTDOWN", "THE LOOP"],
    lines: [
      "{hook}",
      "{wrong}. Every single day.",
      "A hundred people repeat the same mistake.",
      "Stop. Chai first, then the fix.",
      "Just {right}. That's it.",
      "Same result, half the time.",
      "Less effort, cleaner output.",
      "Shared systems win. Less waste, more energy.",
      "Seconds left, and it's already done.",
      "Next time, skip the grind.",
    ],
  },
  explainer: {
    roles: ["hook", "hard", "cost", "pause", "shift", "demo", "proof", "scale", "count", "loop"],
    names: ["THE HOOK", "THE PROBLEM", "WHY IT HAPPENS", "THE PAUSE", "STEP ONE", "STEP TWO", "THE PROOF", "THE SCALE", "THE SHORTCUT", "THE LOOP"],
    lines: [
      "{hook}",
      "Most people get the order backwards.",
      "It's not effort. It's the order you do it in.",
      "Stop. Chai first, then the fix.",
      "Start with the smallest possible version.",
      "Then delete one step every single week.",
      "Less effort, cleaner output.",
      "Small systems beat big intentions.",
      "Seconds left, and it's already done.",
      "Next time, start with the system.",
    ],
  },
  listicle: {
    roles: ["hook", "cost", "hard", "pause", "shift", "win", "demo", "proof", "count", "loop"],
    names: ["THE HOOK", "THE COST", "MISTAKE ONE", "THE PAUSE", "THE FIX", "THE WIN", "THE PROOF", "THE SCALE", "THE COUNTDOWN", "THE LOOP"],
    lines: [
      "{hook}",
      "Everybody treats these like a checklist.",
      "Most people quit at the boring part.",
      "Stop. Chai first, then the fix.",
      "Pick the one that removes the most work.",
      "Then make it repeatable, not heroic.",
      "Less effort, cleaner output.",
      "Shared systems win. Less waste, more energy.",
      "Seconds left, and it's already done.",
      "Next time, start with the system.",
    ],
  },
  story: {
    roles: ["hook", "hard", "cost", "pause", "shift", "win", "proof", "ask", "count", "loop"],
    names: ["THE HOOK", "WHERE IT STARTED", "WHAT BROKE", "THE TURN", "WHAT CHANGED", "THE RESULT", "THE PROOF", "THE LESSON", "THE MOMENT", "THE LOOP"],
    lines: [
      "{hook}",
      "This is where it started going wrong.",
      "Same mistake, again and again, for months.",
      "Then one boring afternoon, everything shifted.",
      "I deleted half the steps. Nothing else.",
      "Same result, half the time.",
      "Less effort, cleaner output.",
      "Small systems beat big intentions.",
      "Seconds left, and it's already done.",
      "Next time, start with the system.",
    ],
  },
  myth: {
    roles: ["hook", "truth", "hard", "cost", "pause", "shift", "proof", "win", "count", "loop"],
    names: ["THE MYTH", "THE TRUTH", "WHY IT STICKS", "THE COST", "THE PAUSE", "THE FIX", "THE PROOF", "THE WIN", "THE COUNTDOWN", "THE LOOP"],
    lines: [
      "{hook}",
      "Here's what actually happens.",
      "It survives because it sounds like effort.",
      "A hundred people repeat the same mistake.",
      "Stop. Chai first, then the fix.",
      "Do the boring version first. Every time.",
      "Less effort, cleaner output.",
      "Same result, half the time.",
      "Seconds left, and it's already done.",
      "Next time, start with the system.",
    ],
  },
  promo: {
    roles: ["hook", "hard", "shift", "demo", "win", "proof", "cost", "scale", "count", "loop"],
    names: ["THE HOOK", "THE OLD WAY", "THE SHIFT", "THE DEMO", "THE WIN", "THE PROOF", "THE COST OF WAITING", "THE SCALE", "THE COUNTDOWN", "THE LOOP"],
    lines: [
      "{hook}",
      "The old way costs you hours every week.",
      "One switch fixes most of it.",
      "Watch what one clean pass looks like.",
      "Same result, half the time.",
      "Less effort, cleaner output.",
      "Every week you wait, the gap grows.",
      "Shared systems win. Less waste, more energy.",
      "Seconds left, and it's already done.",
      "Next time, start with the system.",
    ],
  },
  motivation: {
    roles: ["hook", "hard", "cost", "pause", "shift", "scale", "proof", "win", "count", "loop"],
    names: ["THE HOOK", "THE GRIND", "THE TRAP", "THE PAUSE", "THE SHIFT", "THE SCALE", "THE PROOF", "THE WIN", "THE COUNTDOWN", "THE LOOP"],
    lines: [
      "{hook}",
      "You are not lazy. You are doing it the slow way.",
      "Hard work on the wrong thing still costs you.",
      "Stop. Chai first, then the fix.",
      "Change the system, not your willpower.",
      "Small systems beat big intentions.",
      "Less effort, cleaner output.",
      "Same result, half the time.",
      "Seconds left, and it's already done.",
      "Next time, start with the system.",
    ],
  },
  quote: {
    roles: ["hook", "truth", "cost", "pause", "shift", "proof", "win", "scale", "count", "loop"],
    names: ["THE LINE", "THE MEANING", "WHY IT BITES", "THE PAUSE", "THE SHIFT", "THE PROOF", "THE WIN", "THE SCALE", "THE COUNTDOWN", "THE LOOP"],
    lines: [
      "{hook}",
      "Read it again, slower.",
      "It bites because it's true.",
      "Stop. Chai first, then the fix.",
      "Do the boring version first. Every time.",
      "Less effort, cleaner output.",
      "Same result, half the time.",
      "Small systems beat big intentions.",
      "Seconds left, and it's already done.",
      "Next time, start with the system.",
    ],
  },
};

const GENRE_ALIASES = {
  explainer: "explainer", explain: "explainer", howto: "explainer", "how-to": "explainer",
  comparison: "comparison", compare: "comparison", vs: "comparison",
  listicle: "listicle", list: "listicle", tips: "listicle",
  story: "story", storytelling: "story",
  myth: "myth", "myth-busting": "myth", truth: "myth",
  promo: "promo", product: "promo", ad: "promo", launch: "promo",
  motivation: "motivation", motivational: "motivation", mindset: "motivation",
  quote: "quote", quotes: "quote",
};

function detectGenre(topic, flagGenre) {
  if (flagGenre) {
    const hit = GENRE_ALIASES[String(flagGenre).toLowerCase()];
    if (hit) return hit;
    console.log(`  ! Unknown --genre "${flagGenre}" — auto-detecting instead.`);
  }
  const t = topic.toLowerCase();
  if (/\bvs\.?\b|versus|instead of|better than|rather than/.test(t)) return "comparison";
  if (/\bmyth|misconception|actually true|truth about|biggest lie|lies\b/.test(t)) return "myth";
  if (/\b\d+\s*(ways|tips|steps|reasons|habits|rules|things|mistakes)\b|\b(ways|tips|steps|reasons|habits)\b/.test(t)) return "listicle";
  if (/\b(launch|launching|introducing|new app|product|feature drop|sale|offer|discount|buy now)\b/.test(t)) return "promo";
  if (/\b(i |my |we |our |story|journey|when i|last year|this year)\b/.test(t)) return "story";
  if (/\b(discipline|mindset|motivation|never give up|grind|success|consistency)\b/.test(t)) return "motivation";
  if (topic.length < 110 && /^["'“”]|["'“”]$/.test(topic.trim())) return "quote";
  return "explainer";
}

// Same palette families as theme.ts, kept in sync for the generator.
const PALETTE_SETS = {
  warm: ["sunset", "candy", "sand", "cafe"],
  cool: ["pastel", "midnight", "monsoon", "forest"],
  neon: ["cyber", "midnight", "candy", "sunset"],
  calm: ["pastel", "sand", "forest", "cafe"],
  editorial: ["mono", "midnight", "sand", "pastel"],
};

/** Beat-level shot description for the scene sheet. */
const SHOT = {
  hook: { sfx: "speed-line whoosh, camera shutter", camera: "Handheld push-in, freeze on the hook line", prompt: "Meera mid-panic in a cluttered room while Aryan lifts one eyebrow, 90s retro anime, Shinkai lighting, clean lineart, 9:16 vertical" },
  hard: { sfx: "typing clack, sigh, notification ping", camera: "Slow push-in on hands then face", prompt: "Meera grinding through slow manual work at a messy desk, sweat drops, 90s retro anime, Shinkai lighting, clean lineart, 9:16 vertical" },
  cost: { sfx: "crowd murmur, distant chimes", camera: "Pull-back to reveal the crowd", prompt: "100+ people in identical stressed poses repeating the same action, city backdrop, 90s retro anime, clean lineart, 9:16 vertical" },
  pause: { sfx: "chai cup clink, finger snap", camera: "Static frame, comic pause", prompt: "Aryan stepping in with a chai cup, deadpan smirk, rooftop light, 90s retro anime, clean lineart, 9:16 vertical" },
  shift: { sfx: "digital whoosh, tablet click, soft chime", camera: "Push-in on the new method", prompt: "Aryan pointing at a clean template interface, glowing accents, synced to the beat, 90s retro anime, clean lineart, 9:16 vertical" },
  win: { sfx: "clock ticking fast, chime", camera: "Push-in on the win", prompt: "Meera relieved, checking a result with sparkle, organized desk, 90s retro anime, clean lineart, 9:16 vertical" },
  proof: { sfx: "pop sound, happy chime", camera: "Pan across a before/after split", prompt: "Split screen: clean smart output vs messy manual output, 90s retro anime, clean lineart, 9:16 vertical" },
  scale: { sfx: "energy wave whoosh, planet chime", camera: "Slow pull-back to scale", prompt: "Stylized planet orbited by glowing energy waves linking devices, 90s retro anime, clean lineart, 9:16 vertical" },
  count: { sfx: "clock ticking, music swell", camera: "Handheld countdown", prompt: "Aryan raising a chai cup, glasses glinting, big countdown numbers, neon grid, 90s retro anime, clean lineart, 9:16 vertical" },
  loop: { sfx: "laugh track, chai clink, loop whoosh", camera: "Pull-back that lands on frame 0", prompt: "Chibi Aryan laughing with a chai cup, Meera waving, loop arrow back to the hook, 90s retro anime, clean lineart, 9:16 vertical" },
  truth: { sfx: "paper flip, pencil tap", camera: "Push-in on the correction", prompt: "Meera holding a notebook with a crossed-out myth turning into the truth, paper texture, 90s retro anime, clean lineart, 9:16 vertical" },
  demo: { sfx: "ui click, whoosh", camera: "Pan across the demo", prompt: "Aryan demonstrating one clean step on a glowing panel, cyber palette, 90s retro anime, clean lineart, 9:16 vertical" },
  ask: { sfx: "soft chime, page turn", camera: "Slow push-in on both characters", prompt: "Aryan and Meera looking at the viewer, inviting gesture, rooftop dusk, 90s retro anime, clean lineart, 9:16 vertical" },
};

const NEGATIVE = "no 3D CGI, no distorted hands, no extra limbs, no blurry lineart, no realistic photo";

/* ------------------------------------------------------- look rotation */
/* Used when a beat repeats in a longer cut, so palette / backdrop / camera
   never come back identical. */
const PALETTE_CYCLE = ["sunset", "pastel", "midnight", "cyber", "monsoon", "cafe", "forest", "candy", "sand", "mono"];
const BACKDROP_CYCLE = ["studio", "room", "city", "transit", "rooftop", "space", "grid", "paper"];
const CAMERA_CYCLE = ["push", "pull", "pan-left", "pan-right", "handheld"];

const GRADE_BY_PALETTE = {
  sunset: "warm", candy: "warm", sand: "warm", cafe: "warm",
  pastel: "cool", midnight: "cool", monsoon: "cool", forest: "cool",
  cyber: "neon", mono: "noir",
};

const ROLE_NAMES = {
  hook: "THE HOOK", hard: "THE HARD WAY", cost: "THE COST", pause: "THE PAUSE",
  shift: "THE SHIFT", win: "THE WIN", proof: "THE PROOF", scale: "THE SCALE",
  count: "THE COUNTDOWN", loop: "THE LOOP", truth: "THE TRUTH",
  demo: "THE DEMO", ask: "THE ASK",
};

/**
 * Bridge beats. A 60 s cut keeps the ten story beats but needs more shots than a
 * ten-beat arc provides, so these 4 s beats are woven between them. Each one is a
 * real beat with its own palette, backdrop, camera move and particle layer.
 */
const BRIDGES = [
  { role: "cost",  line: "And it compounds every single week you wait." },
  { role: "pause", line: "No new app, no new gear, no new course." },
  { role: "truth", line: "The fix never needed more effort. Just order." },
  { role: "win",   line: "Same result, half the friction, every time." },
  { role: "scale", line: "Now imagine a hundred people running it." },
  { role: "demo",  line: "One small step, repeated until it is boring." },
  { role: "proof", line: "You can measure the difference by Friday." },
  { role: "cost",  line: "The gap grows quietly while you wait." },
  { role: "ask",   line: "So which one thing would you drop today?" },
  { role: "shift", line: "That single switch is the whole trick." },
];

/** Colour grade / particles / haze for one beat. */
function layersFor(paletteKey, role, backdrop) {  const grade = GRADE_BY_PALETTE[paletteKey] || "neutral";
  const atmosphere =
    role === "cost" ? "rain" :
    role === "win" || role === "proof" || role === "loop" ? "petals" :
    paletteKey === "cyber" ? "embers" :
    "dust";
  const foreground =
    role === "hook" || role === "count" ? "sparks" :
    ["pastel", "candy", "sunset", "sand"].includes(paletteKey) ? "bokeh" : "dust";
  const haze = ["city", "space", "transit"].includes(backdrop) ? 0.55 : 0.3;
  const bloom = ["hook", "win", "proof", "loop"].includes(role) ? 0.6 : 0.4;
  const halation = grade === "warm" ? 0.38 : 0.24;
  return { haze, bloom, grade, atmosphere, foreground, halation };
}

/**
 * Animation timing for a beat.
 *
 * Borrowed from hand-drawn practice (see references/animation-timing.md):
 * action lands at ~34% of the shot so there is setup before it and a readable
 * hold after it; impact punctuation is 2 frames; a whip pan is 6 frames.
 */
const IMPACT_ROLES = ["hook", "count", "win", "truth", "loop", "proof"];
const WHIP_ROLES = ["hook", "count", "win", "shift", "demo", "loop"];
const DRAWING_RATES = { smooth: 1, twos: 2, threes: 3 };
/** Genres that read better as limited animation (fewer drawings per second). */
const AUTO_ANIM = { story: 2, myth: 2, motivation: 2, quote: 3, listicle: 2 };

function drawingRateFor(anim, genreKey) {
  const want = anim || "smooth";
  if (want === "auto") return AUTO_ANIM[genreKey] || 1;
  return DRAWING_RATES[want] || 1;
}

/**
 * The prompt is built as a stack of layers instead of one run-on sentence, so
 * every pass — world, depth, air, light, grade, staging, timing — is explicit and
 * can be reused by a still generator or read by a human.
 */
function promptLayers({ beat, role, paletteKey, backdrop, cameraMove, focus, gestureA, gestureM, aryanExpression, meeraExpression, layers, timing, style, cast }) {
  const castFree = focus === "none";
  const skin = style || STYLES[DEFAULT_STYLE];
  return [
    `L1 SUBJECT — ${beat} (beat: ${role}).`,
    castFree
      ? `L2 CAST — none this beat: no characters in frame, no faces, no hands. The beat is carried by type and graphics, so the video gets a change of texture.`
      : `L2 CAST — ${castPromptLine(cast || DEFAULT_CAST)}`,
    `L3 WORLD — ${backdrop} set in the ${paletteKey} palette, ${skin.sheet}.`,
    `L4 DEPTH — depth haze at ${layers.haze} behind the cast, parallax on a ${cameraMove} camera.`,
    `L5 ATMOSPHERE — ${layers.atmosphere} particles drifting through the air.`,
    `L6 FOREGROUND — blurred ${layers.foreground} passing in front of the lens.`,
    `L7 LIGHT — bloom ${layers.bloom}, halation ${layers.halation}, rim light from the palette accent.`,
    `L8 GRADE — ${layers.grade} grade, vignette, ${Math.round((skin.grain ?? 0.05) * 100)}% film grain.`,
    `L9 STAGING — ${
      castFree
        ? `graphic-only frame: a hard-cut motion-design beat, headline slams in at the hit frame and the graphic builds with it`
        : `${focus} in frame, Aryan ${aryanExpression} gesture ${gestureA}, Meera ${meeraExpression} gesture ${gestureM}`
    }.`,
    `L10 TIMING — ${timing.drawingRate === 1 ? "on ones (full frame rate)" : `drawn on ${timing.drawingRate === 2 ? "twos" : "threes"} (${Math.round(30 / timing.drawingRate)} drawings/s)`}; ${timing.anticipationFrames}f anticipation, ${timing.actionFrames}f action, ${Math.round(timing.overshoot * 100)}% overshoot, ${timing.settleFrames}f settle; action lands at ${Math.round(timing.hitAt * 100)}% of the shot${timing.impact ? "; 2-frame impact frame (invert + focus lines)" : ""}${timing.whipIn ? "; 6-frame whip-pan entrance with motion blur" : ""}.`,
    `L11 STYLE — ${skin.label} (${skin.lemo}): ${skin.blurb}`,
    `L12 NEGATIVE — ${NEGATIVE}, ${skin.avoid}.`,
  ];
}

/** Swap the default anime art direction in a shot prompt for the chosen style,
 *  and append this video's resolved cast looks so a still generator draws the
 *  same two people as the renderer. */
function styledPrompt(prompt, style, castDesc = "") {
  const base = prompt
    .replace(/\s*90s retro anime.*$/i, "")
    .replace(/[,\s]+$/, "");
  const cast = castDesc ? `, cast: ${castDesc}` : "";
  return `${base}${cast}, ${style.sheet}, 9:16 vertical`;
}

/** The prop noun for a cast look, for shot descriptions ("chai cup", "coffee mug", …). */
function propWord(who, cast) {
  const look = (cast && cast[who]) || DEFAULT_CAST[who];
  const words = {
    chai: "a chai cup",
    coffee: "a coffee mug",
    phone: "a phone",
    book: "a book",
  };
  return { has: look.prop && look.prop !== "none", what: words[look.prop] || "" };
}

/** A human phrase for what Meera is holding in the beat descriptions. */
function meeraHolding(cast) {
  const { has, what } = propWord("meera", cast);
  return has ? `holding ${what}` : "gesturing";
}

/** Rewrite the house-look wording inside the beat's base prompt to match this video's cast:
 *  a restyled Aryan without a chai cup must not be described "with a chai cup". */
function castAwarePrompt(prompt, role, cast) {
  const a = propWord("aryan", cast);
  const withA = a.has ? `with ${a.what}` : "hands on hips";
  if (role === "pause") return `Aryan stepping in ${withA}, deadpan smirk, rooftop light, 90s retro anime, clean lineart, 9:16 vertical`;
  if (role === "count") return `Aryan raising ${a.has ? a.what : "a finger"}, ${cast.aryan.glasses === "none" ? "eyes narrowing" : "glasses glinting"}, big countdown numbers, neon grid, 90s retro anime, clean lineart, 9:16 vertical`;
  if (role === "loop") return `Chibi Aryan laughing ${withA}, Meera waving, loop arrow back to the hook, 90s retro anime, clean lineart, 9:16 vertical`;
  if (role === "truth") return `Meera ${meeraHolding(cast)} next to a crossed-out myth turning into the truth, paper texture, 90s retro anime, clean lineart, 9:16 vertical`;
  return prompt;
}

/** SFX wording that follows the prop in the hand ("cup clink" only when there is a cup). */
function castAwareSfx(sfx, role, cast) {
  const a = propWord("aryan", cast);
  if (a.has) return sfx;
  if (role === "loop") return sfx.replace(/chai clink,? ?/i, "");
  if (role === "pause") return sfx.replace(/chai cup clink/i, "finger snap");
  return sfx;
}

/** Fill {placeholders} in a beat line from the topic context. */
function fillLine(line, ctx) {
  return line
    .replace(/\{hook\}/g, ctx.hook)
    .replace(/\{topic\}/g, ctx.topicShort)
    .replace(/\{wrong\}/g, ctx.wrong)
    .replace(/\{right\}/g, ctx.right)
    .replace(/\s+/g, " ")
    .trim();
}

function buildScenes(topic, opts = {}) {
  const { clean } = splitTopic(topic);
  const genreKey = opts.genre || detectGenre(clean, opts.genreFlag);
  const genre = GENRES[genreKey] || GENRES.explainer;
  /* One style per video: it narrows the palettes and backdrops the generator
     draws from, and its art direction replaces the default anime line. */
  const style = opts.style || STYLES[DEFAULT_STYLE];
  const cast = opts.cast || DEFAULT_CAST;
  const paletteCycle = style.palettes && style.palettes.length ? style.palettes : PALETTE_CYCLE;
  const backdropCycle = style.backdrops && style.backdrops.length ? style.backdrops : BACKDROP_CYCLE;

  const ctx = {
    hook: buildHook(clean, 4),
    topicShort: tailWords(clean, 6).replace(/[.?!]+$/, ""),
    wrong: composeLine([splitTopic(topic).waste], 4, 1.0).replace(/\.$/, ""),
    right: tailWords(splitTopic(topic).alt, 5).replace(/[.,;:!?]+$/, ""),
  };

  const themeSet = opts.theme && PALETTE_SETS[opts.theme] ? PALETTE_SETS[opts.theme] : null;

  /* Shorts are 60 s minimum. Shots stay 4 s, so a 60 s cut is 15 shots: the ten
     story beats plus five bridge beats woven between them. */
  const shotSeconds = 4;
  const modern = Boolean(opts.edit);
  const totalSeconds = modern ? Math.max(12, Math.min(300, opts.seconds || budgets[opts.edit])) : Math.max(60, Math.round(opts.seconds || 60));
  const shotCount = modern ? Math.max(5, Math.round(totalSeconds / 3.8)) : Math.max(genre.roles.length, Math.round(totalSeconds / shotSeconds));

  const storyBeats = genre.roles.map((role, i) => ({
    role,
    line: fillLine(genre.lines[i] || "", ctx),
    name: genre.names[i] || ROLE_NAMES[role] || "THE BEAT",
  }));

  if (opts.pilot) storyBeats.splice(0,storyBeats.length,
    {role:"hook",line:"Still stamping forms by hand?",name:"The stack"},
    {role:"shift",line:"Watch this.",name:"One button"},
    {role:"pause",line:"Wait for it.",name:"The reaction"},
    {role:"win",line:"Great. Now I have twice the paperwork.",name:"The payoff"});
  if (modern && storyBeats.length > shotCount) {
    const selected = new Set([0, ...["hard", "shift", "demo", "win", "truth", "proof"].map(r => storyBeats.findIndex(b=>b.role===r)).filter(i=>i>=0).slice(0,shotCount-1)]);
    for (let i=1; selected.size<shotCount; i++) selected.add(i);
    storyBeats.splice(0, storyBeats.length, ...storyBeats.filter((_,i)=>selected.has(i)));
  }
  if (modern && !opts.loop && storyBeats.at(-1)?.role === "loop") storyBeats.pop();
  const extraCount = opts.pilot ? 0 : Math.max(0, shotCount - storyBeats.length);
  const bridges = Array.from({ length: extraCount }).map((_, k) => {
    const b = BRIDGES[k % BRIDGES.length];
    return {
      role: b.role,
      line: b.line,
      name: ROLE_NAMES[b.role] || "THE BEAT",
      after: Math.round(((k + 1) * storyBeats.length) / (extraCount + 1)) - 1,
    };
  });

  const plan = [];
  storyBeats.forEach((beat, i) => {
    plan.push(beat);
    bridges.filter((b) => b.after === i).forEach((b) => plan.push(b));
  });

  const ranges = modern ? schedule(plan,totalSeconds,fps) : null;
  const seenRoles = new Map();

  const scenes = plan.map((beat, i) => {
    const role = beat.role;
    const look = LOOKS[role] || LOOKS.shift;
    const shot = SHOT[role] || SHOT.shift;

    /* LOOKS only fills the fields that matter for that beat, so normalise here
       — a prompt layer must never print "undefined". */
    const gestureA = look.gA ?? "sip";
    const gestureM = look.gM ?? "idle";
    const aryanExpression = look.aExpr ?? "calm";
    const meeraExpression = look.mExpr ?? "focused";
    /* A few beats are graphic-only. `--all-cast` keeps the cast in every shot. */
    let focus = !argv.flags["all-cast"] && CAST_FREE_ROLES.includes(role) ? "none" : look.focus;
    const [startSeconds,durationSeconds] = ranges?.[i] ?? [i*shotSeconds,shotSeconds];
    const directing = modern ? direction(role,opts.opening) : undefined;

    /* A repeated beat rotates palette, backdrop and camera so a 60 s cut never
       shows the same frame twice. */
    const seen = seenRoles.get(role) || 0;
    seenRoles.set(role, seen + 1);

    let paletteKey = opts.palette || (themeSet ? themeSet[i % themeSet.length] : look.palette);
    /* Keep the shot inside the style's palette family without flattening it:
       a look whose palette is outside the family falls back to the family. */
    if (!opts.palette && paletteCycle.length && !paletteCycle.includes(paletteKey)) {
      paletteKey = paletteCycle[i % paletteCycle.length];
    }
    let backdrop = opts.backdrop || look.backdrop;
    if (!opts.backdrop && backdropCycle.length && !backdropCycle.includes(backdrop)) {
      backdrop = backdropCycle[i % backdropCycle.length];
    }
    let cameraMove = look.cameraMove;
    if (seen > 0) {
      if (!opts.palette) {
        const at = paletteCycle.indexOf(paletteKey);
        paletteKey = paletteCycle[(at + 3 * seen) % paletteCycle.length];
      }
      if (!opts.backdrop) {
        const at = backdropCycle.indexOf(backdrop);
        backdrop = backdropCycle[(at + 2 * seen) % backdropCycle.length];
      }
      cameraMove = CAMERA_CYCLE[(CAMERA_CYCLE.indexOf(cameraMove) + seen) % CAMERA_CYCLE.length];
    }

    if (opts.graphics) focus = "none";
    if (directing) {
      cameraMove = directing.transition === "push" ? "push" : "static";
      if (!argv.flags["all-cast"] && directing.shot === "graphic") focus = "none";
    }
    const layers = layersFor(paletteKey, role, backdrop);
    if (style.grade) layers.grade = style.grade;

    /* Timing sheet for this shot — drives the prompt layer AND the renderer. */
    const drawingRate = drawingRateFor(opts.anim, genreKey);
    const timing = {
      drawingRate,
      hitAt: 0.34,
      impact: IMPACT_ROLES.includes(role),
      whipIn: WHIP_ROLES.includes(role) && i > 0,
      anticipationFrames: 4,
      actionFrames: 8,
      settleFrames: 5,
      overshoot: 0.08,
    };

    const layerStack = promptLayers({
      beat: beat.name,
      role,
      paletteKey,
      backdrop,
      cameraMove,
      focus,
      gestureA,
      gestureM,
      aryanExpression,
      meeraExpression,
      layers,
      timing,
      style,
      cast,
    });

    const label =
      seen > 0 ? undefined
        : genreKey === "myth" && role === "hook" ? "MYTH"
        : genreKey === "myth" && role === "truth" ? "TRUTH"
        : genreKey === "comparison" && role === "hard" ? "THE OLD WAY"
        : genreKey === "comparison" && role === "shift" ? "THE FIX"
        : genreKey === "listicle" && role === "hard" ? "MISTAKE"
        : undefined;

    return {
      id: `Scene${String(i + 1).padStart(2, "0")}`,
      name: beat.name,
      startSeconds,
      durationSeconds,
      voEn: composeLine([beat.line], durationSeconds),
      voHi: fitLine(ROLES_HI[role] || "स्मार्ट तरीका अपनाओ।", durationSeconds, 0.2),
      speaker: focus === "meera" ? "MEERA" : focus === "aryan" ? "ARYAN" : i % 2 === 0 ? "MEERA" : "ARYAN",
      captionColor: focus === "meera" ? "pastel-yellow" : "mint-cyan",
      sfx: castAwareSfx(shot.sfx, role, cast),
      camera: shot.camera,
      prompt: styledPrompt(castAwarePrompt(shot.prompt, role, cast), style, castSummary(cast)),
      negativePrompt: `${NEGATIVE}, ${style.avoid}`,
      layerStack,

      // visual direction
      palette: paletteKey,
      backdrop,
      cameraMove,
      focus,
      gestureA,
      gestureM,
      aryanExpression,
      meeraExpression,
      layers,
      drawingRate,
      hitAt: timing.hitAt,
      impact: timing.impact,
      whipIn: timing.whipIn,
      role,
      directing,
      label,
      genre: genreKey,
    };
  });

  /* Keep the duo on screen. A video that leaves one character alone for 8 of
     10 beats stops feeling like a two-hander, so promote evenly spaced solo
     beats to two-shots until at least half the scenes (min 5) show both.
     Graphic-only beats ("none") are never promoted — variety is the point. */
  const target = modern ? 0 : Math.max(5, Math.round(scenes.length * 0.5));
  const solos = scenes.map((s, i) => (s.focus === "meera" || s.focus === "aryan" ? i : -1)).filter((i) => i >= 0);
  const twoShots = scenes.filter((s) => s.focus === "both").length;
  const need = Math.max(0, Math.min(solos.length, target - twoShots));
  for (let k = 0; k < need; k += 1) {
    const pick = solos[Math.min(solos.length - 1, Math.floor(((k + 0.5) * solos.length) / need))];
    scenes[pick].focus = "both";
  }

  return scenes;
}

const ROLES_HI = {
  hook: "ये सच कोई नहीं बताता।",
  hard: "हर दिन वही पुराना तरीका।",
  cost: "सौ लोग वही गलती दोहराते हैं।",
  pause: "रुको। पहले चाय, फिर हल।",
  shift: "बस यही करो। इतना ही।",
  win: "वही नतीजा, आधा समय।",
  proof: "कम मेहनत, बेहतर नतीजा।",
  scale: "सिस्टम चलता है, इच्छाशक्ति नहीं।",
  count: "कुछ सेकंड बचे, और काम हो गया!",
  loop: "अगली बार सिस्टम से शुरू करो।",
  truth: "सच ये है, और ये काम करता है।",
  demo: "एक स्टेप, और साफ नतीजा।",
  ask: "आप क्या करोगे?",
};

// ---------------------------------------------------------------- generated scenesConfig.ts
function buildScenesConfigTs(scenes, meta) {
  const totalFrames = scenes.reduce((a, s) => a + s.durationSeconds * fps, 0);
  const scenesJson = JSON.stringify(scenes, null, 2);
  return `// AUTO-GENERATED by /createv for: ${meta.topic.replace(/\n/g, " ")}
// Do not edit by hand unless you know the scene shape.

export const WIDTH = ${width};
export const HEIGHT = ${height};
export const FPS = ${fps};
export const TOTAL_FRAMES = ${Math.round(totalFrames)};
export const SOCIAL = ${JSON.stringify(meta.social)};
export const SECONDS = ${Math.round(totalFrames / fps)};

/** Visual style preset (createv --style). See createv/styles.mjs + src/style.ts. */
export type StyleId = "anime" | "inkwash" | "ukiyoe" | "riso" | "blueprint" | "newsprint";
export const STYLE: StyleId = ${JSON.stringify(meta.style || "anime")};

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
  palette?: string;
  backdrop?: string;
  cameraMove?: "push" | "pull" | "pan-left" | "pan-right" | "handheld" | "static";
  focus?: "meera" | "aryan" | "both" | "none";
  gestureA?: "idle" | "point" | "sip" | "wave" | "shrug" | "hold" | "think";
  gestureM?: "idle" | "point" | "sip" | "wave" | "shrug" | "hold" | "think";
  aryanExpression?: "calm" | "smirk" | "glint" | "sip" | "chibi";
  meeraExpression?: "panic" | "focused" | "surprised" | "happy" | "calm";
  label?: string;
  genre?: string;
  role?: string;
  directing?: {shot:string;transition:string;intent:string};
  wordStarts?: Partial<Record<"en"|"hi",number[]>>;
  layerStack?: string[];
  drawingRate?: 1 | 2 | 3;
  hitAt?: number;
  impact?: boolean;
  whipIn?: boolean;
  layers?: {
    haze?: number;
    bloom?: number;
    grade?: "warm" | "cool" | "neon" | "noir" | "neutral";
    atmosphere?: "dust" | "petals" | "rain" | "embers" | "none";
    foreground?: "bokeh" | "dust" | "sparks" | "none";
    halation?: number;
  };
}

export const SCENES: SceneEntry[] = ${scenesJson};

export function getSceneFrameRange(scene: SceneEntry): [number, number] {
  return [Math.round(scene.startSeconds * FPS), Math.round((scene.startSeconds + scene.durationSeconds) * FPS)];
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
function buildScriptMd(topic, scenes, meta = {}) {
  const { waste, alt } = splitTopic(topic);
  const genre = scenes[0]?.genre ?? "explainer";
  const hookLine = scenes[0]?.voEn ?? "";
  return `# /createv — Master Script

**Input topic:** ${topic}
**Story shape (genre):** ${genre}
**Visual style:** ${meta.styleLabel || "2D anime"}${meta.lemo ? ` (Lemo-Opuscar: ${meta.lemo})` : ""}
**Cast (this video):** ${meta.castSummary || "(house looks)"}
**Beat 1 (hook):** ${hookLine}
**Contrast:** ${waste} → ${alt}

## Section 1 — Viral hooks & titles
1. (EN) ${hookLine}
2. (EN) ${shorten(waste, 60)} — here's what actually works.
3. (HI) ${scenes[0]?.voHi ?? "यहाँ सच है।"}
4. (HI) क्यों ${shorten(alt, 40)} नहीं इस्तेमाल करते?

## Section 2 — English voiceover (timestamps)
${scenes.map((s) => `- [${s.id}] ${s.startSeconds}s–${s.startSeconds + s.durationSeconds}s — **${s.speaker}**: ${s.voEn}`).join("\n")}

## Section 3 — Hindi/Hinglish voiceover
${scenes.map((s) => `- [${s.id}] — **${s.speaker}**: ${s.voHi}`).join("\n")}

## Section 5 — Hashtags
- EN: #shorts #${genre} #${meta.style && meta.style !== "anime" ? meta.style : "2danime"} #storytelling #tips #anime
- HI: #शॉर्ट्स #${genre} #हिंदी #टिप्स #एनिमेशन
`;
}

function buildSceneSheetMd(scenes, meta = {}) {
  const blocks = scenes.map((s) => {
    const startM = Math.floor(s.startSeconds / 60);
    const startS = String(s.startSeconds % 60).padStart(2, "0");
    const endT = s.startSeconds + s.durationSeconds;
    const endM = Math.floor(endT / 60);
    const endS = String(endT % 60).padStart(2, "0");
    return `### ${s.id}: ${s.name} (${startM}:${startS}–${endM}:${endS} | ${s.durationSeconds}.0s)
- **Voiceover / Audio Sync:** [${s.speaker}] ${s.voEn} / ${s.voHi} — *${s.sfx}*
- **Camera & Motion:** ${s.camera} · ${s.cameraMove ?? "push"} · ${s.focus ?? "both"} in frame
- **Timing:** ${s.drawingRate === 2 ? "on twos (15 drawings/s)" : s.drawingRate === 3 ? "on threes (10 drawings/s)" : "on ones (30 drawings/s)"} · action lands at ${Math.round((s.hitAt ?? 0.34) * 100)}% of the shot${s.impact ? " · 2-frame impact frame" : ""}${s.whipIn ? " · 6-frame whip-pan in" : ""}
- **Look:** palette \`${s.palette ?? "sunset"}\` · backdrop \`${s.backdrop ?? "studio"}\` · gesture ${s.gestureM ?? "idle"}/${s.gestureA ?? "idle"}${s.label ? ` · label "${s.label}"` : ""}
- **Master 2D Prompt:** ${s.prompt}
- **Enhancement Layers (stack):**
${(s.layerStack ?? []).map((l) => `  - ${l}`).join("\n") || "  - (none)"}
- **Negative Prompt:** ${s.negativePrompt}
`;
  });
  return `# /createv — Scene-by-Scene 2D Prompt Sheet

**Story shape (genre):** ${meta.genre || scenes[0]?.genre || "explainer"}
**Visual style:** ${meta.styleLabel || "2D anime"}${meta.lemo ? ` (Lemo-Opuscar: ${meta.lemo})` : ""}
**Cast (this video):** ${meta.castSummary || "(house looks)"}
**Look:** ${meta.lookSummary || "-"}

${blocks.join("\n---\n\n")}`;
}

function buildTimeline(scenes) {
  return {
    fps,
    width,
    height,
    totalSeconds: scenes.reduce((a, s) => a + s.durationSeconds, 0),
    totalFrames: Math.round(scenes.reduce((a, s) => a + s.durationSeconds * fps, 0)),
    beats: scenes.map((s) => ({
      id: s.id,
      name: s.name,
      start: s.startSeconds,
      duration: s.durationSeconds,
      directing: s.directing,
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
  // English spoken text MUST be the same string that is burned in as a
  // caption, otherwise the voiceover and the subtitles drift apart.
  const roman = {
    hook: "Mehnat overrated hai agar aap maujood tools bhool jaayein.",
    hard: "Har din wahi manual mehnat, wahi thakaan.",
    cost: "Sau log wahi bekaar galti dohraate hain.",
    pause: "Bas. Pehle chai, phir plan.",
    shift: "Jo pehle se hai wahi istemaal karo. Smart bano.",
    win: "Ghante, paise aur shaanti, sab bachao.",
    proof: "Graahkon ko tez, saaf nateeje milte hain.",
    scale: "Saajha tools. Kam barbaadi, zyada oorja.",
    count: "Kuch second bache. Tool hi hero hai!",
    loop: "Agli baar mehnat mat karo. Jo hai wahi istemaal karo.",
    truth: "Sach ye hai, aur ye kaam karta hai.",
    demo: "Ek step, aur saaf nateeja.",
    ask: "Aap kya karoge?",
  };
  return {
    en: scene.voEn,
    hi: scene.voHi,
    hiRoman: roman[scene.role] || roman.loop,
  };
}

function buildAudioManifest(scenes, ctx) {
  return {
    lines: scenes.map((s) => {
      const t = ttsFor(s, ctx);
      return {
        id: s.id,
        start: s.startSeconds,
        durationSeconds: s.durationSeconds,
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

function manifestHash(manifestPath, lang) {
  const raw = fs.readFileSync(manifestPath, "utf8");
  const data = JSON.parse(raw);
  const text = data.lines
    .map((l) => `${l.id}:${lang === "hi" ? l.hiText : l.enText}`)
    .join("\n");
  return crypto.createHash("sha1").update(`${lang}\n${text}`).digest("hex");
}

function countLines(linesDir, lang) {
  if (!fs.existsSync(linesDir)) return 0;
  return fs
    .readdirSync(linesDir)
    .filter((f) => f.startsWith(`${lang}_Scene`) && f.endsWith(".wav")).length;
}

/** Voice lines are only reusable if the script text has not changed. */
function linesFresh(linesDir, manifestPath, lang, expected) {
  const stamp = rs(linesDir, `.hash_${lang}`);
  if (!fs.existsSync(stamp)) return false;
  if (fs.readFileSync(stamp, "utf8").trim() !== manifestHash(manifestPath, lang)) return false;
  return countLines(linesDir, lang) >= expected;
}

function clearLines(linesDir, lang) {
  if (!fs.existsSync(linesDir)) return;
  for (const f of fs.readdirSync(linesDir)) {
    if (f.startsWith(`${lang}_Scene`) && f.endsWith(".wav")) fs.unlinkSync(rs(linesDir, f));
  }
  const stamp = rs(linesDir, `.hash_${lang}`);
  if (fs.existsSync(stamp)) fs.unlinkSync(stamp);
}

function buildAudio(outDir, lang) {
  const audioDir = rs(outDir, "audio");
  const linesDir = rs(audioDir, "lines");
  ensureDir(linesDir);
  const manifest = rs(rs(outDir, "content"), "audio_manifest.json");
  const trackOut = rs(audioDir, `${lang}_track.wav`);
  const expected = JSON.parse(fs.readFileSync(manifest, "utf8")).lines.length;
  const wantTts = argv.flags.tts === "kitten" ? "kitten" : argv.flags.tts === "sapi" ? "sapi" : KITTEN_PY ? "kitten" : "sapi";

  // 1) voice lines — re-synthesised whenever the script text changes
  const reuse = linesFresh(linesDir, manifest, lang, expected);
  if (reuse) {
    console.log(`      voice: reusing ${expected} cached ${lang} lines (script unchanged)`);
  } else {
    clearLines(linesDir, lang);
  }

  if (!reuse && wantTts === "kitten" && KITTEN_PY) {
    console.log(`      voice: Kitten TTS 2 Pico (KittenML/kitten-tts-2-pico, ${lang})`);
    const kit = rs(__dirname, "kitten_tts.py");
    const ok = tryRun(
      `${KITTEN_PY} "${kit}" --manifest "${manifest}" --out-dir "${linesDir}" --lang ${lang}`,
      outDir
    );
    if (!ok) console.log("      ! Kitten TTS failed — falling back to SAPI");
  }

  const haveLines = countLines(linesDir, lang) >= expected;
  if (!haveLines && process.platform === "win32") {
    console.log(`      voice: Windows SAPI fallback (${lang})`);
    const ps = rs(__dirname, "synth_sapi.ps1");
    tryRun(
      `powershell -NoProfile -ExecutionPolicy Bypass -File "${ps}" -Manifest "${manifest}" -OutDir "${linesDir}" -Lang ${lang}`,
      outDir
    );
  }
  if (countLines(linesDir, lang) >= expected) {
    fs.writeFileSync(rs(linesDir, `.hash_${lang}`), manifestHash(manifest, lang), "utf8");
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

  return {ok: mixed && fs.existsSync(trackOut), voiced:countLines(linesDir,lang)>=expected};
}

function muxAudio(outDir, lang, wantDual, filename = "video.mp4") {
  const outSub = rs(outDir, "out");
  const silent = rs(outSub, "video_silent.mp4");
  const track = rs(rs(outDir, "audio"), `${lang}_track.wav`);
  if (!fs.existsSync(silent) || !fs.existsSync(track)) return false;

  const meta = LANG_META[lang] || LANG_META.en;
  const mainOut = rs(outSub, filename);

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
/* Resolve the cast before anything is written: the project dir may already hold
   content/cast.json from an earlier run, which is reused when no cast flag is given. */
const castInfo = castFromInputs(outDir);
const cast = castInfo.cast;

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

const edit = argv.flags.edit || (argv.flags.pilot || argv.flags.graphics ? "short" : undefined);
const platform = argv.flags.platform || "shorts";
const opening = argv.flags.opening || "consequence";
const captions = argv.flags.captions || (edit ? "spoken" : "en");
if ((edit && !Object.hasOwn(budgets,edit)) || !Object.hasOwn(placements,platform) || !["consequence","action","question"].includes(opening) || !["spoken","en","hi","dual","off"].includes(captions)) throw new Error("Invalid social edit, platform, opening or caption option");
const spokenLanguage = detectLang(topic, argv.flags.lang);
// 2) build content
const scenes = buildScenes(topic, {
  genre: argv.flags.genre && detectGenre(topic, argv.flags.genre),
  genreFlag: argv.flags.genre,
  theme: argv.flags.theme,
  palette: argv.flags.palette,
  backdrop: argv.flags.backdrop,
  seconds: Number(argv.flags.seconds) || undefined,
  edit, opening, graphics: argv.flags.graphics === true, pilot: argv.flags.pilot === true, loop: argv.flags.loop === true,
  anim: argv.flags.anim || "smooth",
  style,
  cast,
});
const meta = {
  topic,
  social: {graphics:argv.flags.graphics === true, voice:spokenLanguage, pilot:argv.flags.pilot === true, captions: captions === "spoken" ? spokenLanguage : captions, safe: placements[platform], overlay: argv.flags["safe-overlay"] === true, loop: !edit || argv.flags.loop === true},
  genre: scenes[0]?.genre,
  style: style.id,
  styleLabel: style.label,
  lemo: style.lemo,
  lookSummary: [...new Set(scenes.map((s) => `${s.palette}/${s.backdrop}`))].join(", "),
  castSummary: castSummary(cast),
  castPrompt: castPromptLine(cast),
};

// Optional forced-alignment input: timestamps refer to the final mixed timeline,
// expressed as seconds from the start of each scene, not the source TTS clip.
if (argv.flags["word-timings"]) {
  const data = JSON.parse(fs.readFileSync(String(argv.flags["word-timings"]), "utf8"));
  for (const [id, tracks] of Object.entries(data)) {
    const scene = scenes.find(s=>s.id===id);
    if (!scene || !tracks || typeof tracks!=="object") throw new Error(`Unknown or invalid timing scene: ${id}`);
    scene.wordStarts = {};
    for (const [language,times] of Object.entries(tracks)) {
      const text = language === "en" ? scene.voEn : language === "hi" ? scene.voHi : null;
      if (!text || !Array.isArray(times) || times.length!==text.trim().split(/\s+/).length || times.some((t,i)=>typeof t!=="number" || t<0 || t>=scene.durationSeconds || (i>0 && t<times[i-1]))) throw new Error(`Invalid word timings: ${id}/${language}`);
      scene.wordStarts[language]=times.map(t=>Math.min(Math.ceil(scene.durationSeconds*fps)-1,Math.round(t*fps)));
    }
  }
}

console.log(`genre : ${meta.genre}`);
console.log(`style : ${style.label} (${style.lemo})`);
console.log(`look  : ${[...new Set(scenes.map((s) => `${s.palette}/${s.backdrop}`))].join(", ")}`);
console.log(`cast  : ${castInfo.changed.length ? `${castInfo.changed.join(" + ")} customised` : "house looks (Aryan + Meera)"}`);
console.log(`        ${meta.castSummary}`);
for (const w of castInfo.warnings) console.log(`        ! ${w}`);

// 3) write content files
console.log(`[2/6] Writing content/`);
const contentDir = rs(outDir, "content");
ensureDir(contentDir);
for (const l of ["en","hi"]) fs.writeFileSync(rs(contentDir, `captions-${l}.srt`), subtitles(scenes,l));
fs.writeFileSync(rs(contentDir,"openings.json"),JSON.stringify(["consequence","action","question"].map(o=>({opening:o,selected:o===opening,flag:`--opening ${o}`})),null,2));

fs.writeFileSync(rs(contentDir, "script.md"), buildScriptMd(topic, scenes, meta), "utf8");
fs.writeFileSync(rs(contentDir, "scene-sheet.md"), buildSceneSheetMd(scenes, meta), "utf8");
fs.writeFileSync(rs(contentDir, "timeline.json"), JSON.stringify(buildTimeline(scenes), null, 2), "utf8");
fs.writeFileSync(
  rs(contentDir, "cast.json"),
  JSON.stringify(
    {
      _comment:
        "Per-video cast looks. Edit any field and re-run createv without cast flags to apply, or pass --cast-aryan/--cast-meera/--cast-file. Field reference: references/cast-bible.md.",
      topic,
      sources: castInfo.sources,
      cast,
    },
    null,
    2
  ),
  "utf8"
);
fs.writeFileSync(
  rs(contentDir, "tasks.json"),
  JSON.stringify(
    {
      slug,
      topic,
      status: "built",
      style: style.id,
      styleLabel: style.label,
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

// 4) generate scenesConfig.ts + castConfig.ts
console.log(`[3/6] Generating src/scenesConfig.ts + src/castConfig.ts`);
ensureDir(rs(outDir, "src"));
fs.writeFileSync(rs(rs(outDir, "src"), "scenesConfig.ts"), buildScenesConfigTs(scenes, meta), "utf8");
fs.writeFileSync(rs(rs(outDir, "src"), "castConfig.ts"), buildCastConfigTs(cast, topic), "utf8");

// 5) ensure modules
console.log(`[4/6] Checking dependencies…`);
const noInstall = argv.flags["no-install"] === true;
const rootWithModules = findNodeModules(outDir);
if (noInstall) {
  console.log(`      Skipping npm install (--no-install)`);
} else if (!rootWithModules) {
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
const wantRender = argv.flags.render === true || argv.flags["opening-preview"] === true || argv.flags.review === true;
const frames = argv.flags.frames || (argv.flags["opening-preview"] ? `0-${Math.min(Math.round(scenes[0].durationSeconds*fps),fps*3)-1}` : undefined);

// Run remotion from the nearest project that has node_modules, pointing at
// the generated entry via a relative path. Falls back to the out dir itself.
const moduleRoot = findNodeModules(outDir) || outDir;
const posix = (p) => p.replace(/\\/g, "/");
const relEntry = posix(path.relative(moduleRoot, rs(rs(outDir, "src"), "index.tsx")));
const outSub = rs(outDir, "out");
ensureDir(outSub);
const delivery = frames ? "opening-preview.mp4" : argv.flags.review ? "review.mp4" : "video.mp4";
const relStill = posix(path.relative(moduleRoot, rs(outSub, argv.flags.cover ? "cover.png" : "still.png")));
const relSilent = posix(path.relative(moduleRoot, rs(outSub, "video_silent.mp4")));

// 5) build the audio track for the chosen language (English by default)
const lang = detectLang(topic, argv.flags.lang);
const wantDual = argv.flags["dual-audio"] === true;
const noAudio = argv.flags["no-audio"] === true;
let audioOk = false;
if (!noAudio) {
  console.log(`\n[5/7] Building ${LANG_META[lang].label} audio track…`);
  const voiceResult = buildAudio(outDir, lang);
  audioOk = voiceResult.ok;
  if (wantRender && !frames && !argv.flags.review && (!voiceResult.voiced || !audioOk) && !argv.flags["allow-fallback"]) throw new Error("Voice or mix unavailable. Use --review for a draft or --allow-fallback to approve fallback audio.");
  if (audioOk && wantDual) buildAudio(outDir, lang === "en" ? "hi" : "en");
  console.log(audioOk ? `      audio ready ✓ (${LANG_META[lang].label})` : `      audio skipped/failed — video will be silent`);
} else {
  console.log(`\n[5/7] Skipping audio (--no-audio)`);
}

if (wantStill || argv.flags.cover) {
  console.log(`[6/7] Rendering still…`);
  const frame = argv.flags.frame === undefined ? Math.min(12, Math.round(scenes[0].durationSeconds*fps)-1) : Number(argv.flags.frame);
  run(
    `npx remotion still "${relEntry}" MyComposition "${relStill}" --frame=${frame} --overwrite`,
    moduleRoot
  );
}

if (wantRender) {
  console.log(`[7/7] Rendering MP4…`);
  if (frames && !/^\d+(?:-\d+)?$/.test(frames)) throw new Error("Invalid --frames range");
  const frameArg = (frames ? ` --frames=${frames}` : "") + (argv.flags.review ? " --scale=0.5" : "");
  run(
    `npx remotion render "${relEntry}" MyComposition "${relSilent}" --image-format jpeg --codec h264 --crf 18 --overwrite${frameArg}`,
    moduleRoot
  );

  if (audioOk && !frames && muxAudio(outDir, lang, wantDual, delivery)) {
    console.log(`      muxed ${LANG_META[lang].label} audio → out/${delivery}`);
    if (wantDual) console.log(`      dual-audio version → out/video_dual_audio.mkv`);
  } else {
    if (audioOk && !frames && !argv.flags.review && !argv.flags["allow-fallback"]) throw new Error("Audio mux failed; no final video was written.");
    fs.copyFileSync(rs(outSub, "video_silent.mp4"), rs(outSub, delivery));
    console.log(`      no audio — wrote ${delivery}`);
  }
  const input = rs(outSub, delivery);
  if (argv.flags.review || argv.flags["contact-sheet"]) ff(`-y -hide_banner -loglevel error -i "${input}" -vf "fps=12/${Math.max(1,frames?3:scenes.reduce((n,s)=>n+s.durationSeconds,0))},scale=144:-2,tile=4x3" -frames:v 1 "${rs(outSub,"contact-sheet.jpg")}"`, outDir);
  fs.writeFileSync(rs(outSub, "review-checks.json"), JSON.stringify({delivery, audioMixed:audioOk && !frames, overlay:meta.social.overlay, alignedScenes:scenes.filter(s=>s.wordStarts).length, playbackChecks:["Listen for clipping or missing voice", "Check caption timestamps against speech", "Check faces, props and captions against platform overlays", "Watch muted: is the premise and payoff clear?", "Check for repetitive shots"]},null,2));
}

console.log(`\n✓ Done. Project: ${outDir}`);
console.log(`  • content/script.md`);
console.log(`  • content/scene-sheet.md`);
console.log(`  • content/timeline.json`);
console.log(`  • content/audio_manifest.json`);
console.log(`  • content/cast.json`);
console.log(`  • src/scenesConfig.ts`);
console.log(`  • src/castConfig.ts`);
if (wantStill) console.log(`  • out/still.png`);
if (wantRender) {
  console.log(`  • out/${delivery}`);
  if (audioOk && wantDual) console.log(`  • out/video_dual_audio.mkv (EN + HI audio tracks)`);
}
console.log(`\nRender manually with:\n  cd "${outDir}"\n  npx remotion render src/index.tsx MyComposition out/video_silent.mp4`);
process.exit(0);
