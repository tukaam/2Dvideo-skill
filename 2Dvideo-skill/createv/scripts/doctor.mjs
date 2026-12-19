#!/usr/bin/env node
/**
 * doctor.mjs — one-command health check for /createv.
 *
 *   node scripts/doctor.mjs
 *
 * Answers the only question a new creator has after installing: "will it work
 * on this machine, and if not, what do I run?" Core checks (node, template,
 * styles, ffmpeg) gate the exit code; voice, python and the Lemo-Opuscar
 * library are reported as upgrades, not failures.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { STYLES } from "../styles.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE = path.resolve(__dirname, "..", "template");
const REFS = path.resolve(__dirname, "..", "references");

const green = (s) => `\x1b[32m${s}\x1b[0m`;
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;
const bold = (s) => `\x1b[1m${s}\x1b[0m`;

const rows = [];
let coreOk = true;
function ok(label, detail) {
  rows.push([green("✓"), label, dim(detail || "")]);
}
function warn(label, detail) {
  rows.push(["\x1b[33m•\x1b[0m", label, dim(detail || "")]);
}
function fail(label, detail, hint) {
  coreOk = false;
  rows.push([red("✗"), label, red(detail || "") + (hint ? "\n      " + dim("fix: " + hint) : "")]);
}

function run(cmd, args) {
  // No shell: args stay quoted correctly for `python -c "…"` on Windows too.
  try {
    let r = spawnSync(cmd, args, { encoding: "utf8" });
    if (r.error) r = spawnSync(cmd, args, { encoding: "utf8", shell: true });
    return { ok: r.status === 0, out: ((r.stdout || "") + (r.stderr || "")).trim() };
  } catch {
    return { ok: false, out: "" };
  }
}

function findUp(start, rel) {
  let dir = start;
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(dir, rel))) return path.join(dir, rel);
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

// ---- core ----------------------------------------------------------------
const nodeMajor = Number(process.versions.node.split(".")[0]);
if (nodeMajor >= 18) ok("node", `v${process.versions.node}`);
else fail("node", `v${process.versions.node}`, "install Node 18 or newer");

const required = [
  "assets/HeroCharacter.tsx",
  "assets/Meera.tsx",
  "src/index.tsx",
  "src/theme.ts",
  "src/style.ts",
  "src/cast.ts",
  "src/castConfig.ts",
  "src/scenes/Scene.tsx",
  "src/components/StyleLayer.tsx",
  "src/components/KineticScene.tsx",
];
const missing = required.filter((f) => !fs.existsSync(path.join(TEMPLATE, f)));
if (!missing.length) ok("template", `${required.length} composition files + cast`);
else fail("template", `missing: ${missing.join(", ")}`, "reinstall the skill (install.ps1 / install.sh)");

const castScript = path.resolve(__dirname, "cast.mjs");
if (fs.existsSync(castScript)) ok("cast", "cast.mjs (per-video --cast-aryan / --cast-meera / --cast / --cast-file)");
else fail("cast", "missing scripts/cast.mjs", "reinstall the skill (install.ps1 / install.sh)");

const styleIds = Object.keys(STYLES);
const refDocs = ["pipeline.md", "cast-bible.md", "animation-timing.md", "style-library.md", "qa-checklist.md"];
const missingDocs = refDocs.filter((f) => !fs.existsSync(path.join(REFS, f)));
if (styleIds.length && !missingDocs.length) ok("styles", `${styleIds.length} presets: ${styleIds.join(", ")}`);
else fail("styles", missingDocs.length ? `missing docs: ${missingDocs.join(", ")}` : "no presets", "reinstall the skill");

const ffmpeg = run("ffmpeg", ["-version"]);
const ffprobe = run("ffprobe", ["-version"]);
if (ffmpeg.ok && ffprobe.ok) ok("ffmpeg + ffprobe", ffmpeg.out.split(/\r?\n/)[0].slice(0, 48));
else fail("ffmpeg + ffprobe", "not found on PATH", "install ffmpeg (winget install Gyan.FFmpeg / brew install ffmpeg / apt install ffmpeg)");

const remotion = findUp(process.cwd(), path.join("node_modules", "remotion", "package.json")) ||
  findUp(TEMPLATE, path.join("node_modules", "remotion", "package.json"));
if (remotion) ok("remotion", path.dirname(remotion));
else warn("remotion", "no node_modules yet — the first scaffold runs `npm install` by itself");

// ---- upgrades ------------------------------------------------------------
const py = process.platform === "win32" ? run("python", ["--version"]) : run("python3", ["--version"]);
if (py.ok) {
  ok("python", py.out);
  const pyCmd = process.platform === "win32" ? "python" : "python3";
  const kt = run(pyCmd, ["-c", "import kittenml, sys; print('kittenml ok')"]);
  if (kt.ok) ok("kittenml", "Kitten TTS 2 Pico voice engine");
  else warn("kittenml", "not installed — voiceovers fall back to SAPI (Windows) or none. Run scripts/install_voice.ps1 / install_voice.sh");
} else {
  warn("python", "not found — voiceovers fall back to SAPI (Windows) or none");
}

// Named sub-skills (createv-ukiyoe, createv-myth, …): installed beside this
// skill (~/.agents/skills/createv-*), or generated in the repo's subskills/.
const skillRoot = path.resolve(__dirname, "..");
const subDirs = [...new Set([path.resolve(skillRoot, ".."), path.join(skillRoot, "..", "subskills")])];
const foundSubs = new Set();
for (const dir of subDirs) {
  if (!fs.existsSync(dir)) continue;
  for (const d of fs.readdirSync(dir)) {
    if (/^createv-/.test(d) && fs.existsSync(path.join(dir, d, "SKILL.md"))) foundSubs.add(d);
  }
}
const subSkills = [...foundSubs].sort();
if (subSkills.length) ok("sub-skills", `${subSkills.length} named presets: ${subSkills.map((s) => s.replace(/^createv-/, "")).join(", ")}`);
else warn("sub-skills", "none found — run install.ps1 / install.sh from the repo");

const lemoCandidates = [
  process.env.LEMO_OPUSCAR_HOME,
  path.join(os.homedir(), "lemo-opuscar"),
  path.join(os.homedir(), ".agents", "skills", "lemo-opuscar"),
].filter(Boolean);
const lemo = lemoCandidates.find((p) => fs.existsSync(path.join(p, "AGENTS.md")) || fs.existsSync(p));
if (lemo) ok("lemo-opuscar", lemo);
else warn("lemo-opuscar", "not found — the 6 style presets still work; the wider ~100-style library is optional");

// ---- report --------------------------------------------------------------
console.log(`\n${bold("CreateV doctor")} ${dim(`· ${os.platform()} ${os.arch()} · node v${process.versions.node}`)}\n`);
for (const [mark, label, detail] of rows) {
  console.log(`  ${mark} ${label.padEnd(18)} ${detail}`);
}
console.log("");
if (coreOk) {
  console.log(green("READY") + " — make a video:\n  " + dim('node scripts/createv.mjs "<topic or quote>" --out ./out/demo --style ukiyoe --render'));
  console.log("  " + dim("(--still --frame 45 for one frame · --no-audio to skip the voiceover · --list-styles for the looks)"));
  console.log("  " + dim('restyle the cast: --cast-meera "pink bob, green cardigan, headphones"  (or --help for the cast flags)'));
  console.log("  " + dim("or load a named preset skill: createv-ukiyoe · createv-inkwash · createv-myth · createv-promo · …"));
  process.exit(0);
} else {
  console.log(red("NOT READY") + " — fix the ✗ rows above, then run doctor again.");
  process.exit(1);
}
