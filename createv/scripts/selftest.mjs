#!/usr/bin/env node
/**
 * selftest.mjs — fast, no-render contract tests for /createv.
 *
 *   node scripts/selftest.mjs
 *
 * Scaffolds throwaway projects with `--no-audio` (no TTS, no browser) and
 * asserts the guarantees the skill makes to an agent:
 *   - 60 s minimum -> 15 shots / 1800 frames; 90 s -> 23 shots / 2760 frames
 *   - every named preset (subskills/) routes to its style/genre and a 60 s+ plan
 *   - generated presets match tools/subskills.mjs (build-subskills --check)
 *   - prompts never contain "undefined"; the layer stack is L1..L12
 *   - style presets restrict palettes + backdrops and stamp L11/L12
 *   - --style aliases resolve; unknown styles fail loudly
 *   - cast-free beats exist by default and disappear with --all-cast
 *   - captions are English only and never empty
 *   - the explainer copy never embeds the raw topic in a verb frame
 *   - --help / --list-styles exit 0
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(__dirname, "createv.mjs");
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), "createv-selftest-"));

const green = (s) => `\x1b[32m${s}\x1b[0m`;
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

let passed = 0;
let failed = 0;
const failures = [];

function check(name, cond, detail) {
  if (cond) {
    passed++;
    console.log(`  ${green("✓")} ${name}`);
  } else {
    failed++;
    failures.push(name + (detail ? ` — ${detail}` : ""));
    console.log(`  ${red("✗")} ${name}${detail ? dim(" — " + detail) : ""}`);
  }
}

function cli(args) {
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8" });
  return { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
}

function scaffold(name, args) {
  const out = path.join(ROOT, name);
  const r = cli([...args, "--out", out, "--no-audio", "--no-install"]);
  if (r.code !== 0) throw new Error(`scaffold ${name} failed (${r.code}):\n${r.out.slice(-1200)}`);
  const cfg = fs.readFileSync(path.join(out, "src", "scenesConfig.ts"), "utf8");
  const sheet = fs.readFileSync(path.join(out, "content", "scene-sheet.md"), "utf8");
  const script = fs.readFileSync(path.join(out, "content", "script.md"), "utf8");
  const m = cfg.match(/export const SCENES: SceneEntry\[\] = (\[[\s\S]*?\n\]);/);
  if (!m) throw new Error(`could not parse SCENES from ${name}`);
  const scenes = JSON.parse(m[1]);
  const num = (k) => Number((cfg.match(new RegExp(`export const ${k} = (\\d+);`)) || [])[1]);
  const style = (cfg.match(/export const STYLE: StyleId = "([a-z]+)";/) || [])[1];
  return { out, cfg, sheet, script, scenes, totalFrames: num("TOTAL_FRAMES"), seconds: num("SECONDS"), style };
}

const hasDevanagari = (s) => /[\u0900-\u097F]/.test(s);
const TOPIC = "why morning routines fail and what actually works";

console.log("\nCreateV selftest\n");

// ---------------------------------------------------------------- CLI surface
console.log("CLI surface");
{
  const help = cli(["--help"]);
  check("--help exits 0 and lists styles", help.code === 0 && help.out.includes("inkwash") && help.out.includes("--style"));
  const ls = cli(["--list-styles"]);
  check("--list-styles exits 0 with 6 presets", ls.code === 0 && ["anime", "inkwash", "ukiyoe", "riso", "blueprint", "newsprint"].every((s) => ls.out.includes(s)));
  const bad = cli(["anything", "--style", "bogus"]);
  check("unknown --style fails loudly", bad.code !== 0 && bad.out.includes('Unknown --style "bogus"'));
  const noTopic = cli([]);
  check("missing topic exits non-zero with usage", noTopic.code !== 0 && noTopic.out.includes("Usage:"));
}

// ---------------------------------------------------------------- default
console.log("\nDefault anime, 60 s");
const anime = scaffold("anime", [TOPIC]);
check("15 shots, 1800 frames, 60 s", anime.scenes.length === 15 && anime.totalFrames === 1800 && anime.seconds === 60, `${anime.scenes.length} shots / ${anime.totalFrames}f`);
check("STYLE = anime", anime.style === "anime");
check("no 'undefined' in prompts or config", !anime.cfg.includes("undefined") && !anime.sheet.includes("undefined"));
check("layer stack is L1..L12", anime.scenes.every((s) => s.layerStack?.length === 12 && s.layerStack[0].startsWith("L1 ") && s.layerStack[10].startsWith("L11 STYLE") && s.layerStack[11].startsWith("L12 NEGATIVE")));
check("every shot has caption, palette, backdrop, timing", anime.scenes.every((s) => s.voEn.trim().length > 0 && s.palette && s.backdrop && typeof s.hitAt === "number" && s.layers));
check("captions are English only", anime.scenes.every((s) => !hasDevanagari(s.voEn)));
check("cast-free beats present by default", anime.scenes.some((s) => s.focus === "none"));
check("adjacent shots change look", anime.scenes.every((s, i, a) => i === 0 || `${s.palette}/${s.backdrop}` !== `${a[i - 1].palette}/${a[i - 1].backdrop}`));
check("copy: explainer beat is grammatical", anime.sheet.includes("Most people get the order backwards.") && !anime.sheet.includes("get routines fail"));
check("prompt stack carries the anime art line", anime.scenes[0].layerStack[10].includes("2D anime") && anime.scenes[0].layerStack[10].includes("90s TV-anime cel look"));
check("scene sheet header names genre + style", anime.sheet.includes("**Visual style:**") && anime.sheet.includes("**Story shape (genre):** explainer"));
check("script.md names the style", anime.script.includes("**Visual style:** 2D anime"));

// ---------------------------------------------------------------- styles
console.log("\nStyle presets");
const uki = scaffold("ukiyoe", [TOPIC, "--style", "ukiyoe"]);
const UK_PAL = ["washi", "sand", "sunset"];
const UK_BD = ["rooftop", "city", "paper", "studio"];
check("STYLE = ukiyoe", uki.style === "ukiyoe");
check("palettes restricted to the preset family", uki.scenes.every((s) => UK_PAL.includes(s.palette)), [...new Set(uki.scenes.map((s) => s.palette))].join(","));
check("backdrops restricted to the preset family", uki.scenes.every((s) => UK_BD.includes(s.backdrop)), [...new Set(uki.scenes.map((s) => s.backdrop))].join(","));
check("L11 names the style + L12 carries its avoid-list", uki.scenes.every((s) => s.layerStack[10].includes("Ukiyo-e woodblock") && s.layerStack[10].includes("ukiyoe") && s.layerStack[11].includes("no soft airbrush shading")));
check("master prompt uses the style art direction", uki.scenes.every((s) => s.prompt.includes("ukiyo-e woodblock") && !s.prompt.includes("90s retro anime")));
check("scene sheet is headed with the style", uki.sheet.includes("Ukiyo-e woodblock") && uki.sheet.includes("Lemo-Opuscar: ukiyoe"));

const alias = scaffold("alias", [TOPIC, "--style", "sumi-e"]);
check("alias --style sumi-e resolves to inkwash", alias.style === "inkwash" && alias.scenes.every((s) => ["ricepaper", "mono", "midnight"].includes(s.palette)));
const slug = scaffold("slug", [TOPIC, "--style", "risograph"]);
check("slug --style risograph resolves to riso", slug.style === "riso");
const bp = scaffold("blueprint", [TOPIC, "--style", "blueprint"]);
check("blueprint uses the draft ground and L12 negative", bp.scenes.every((s) => ["draft", "midnight", "mono"].includes(s.palette)) && bp.scenes[0].negativePrompt.includes("no painterly shading"));

// ---------------------------------------------------------------- flags
console.log("\nFlags");
const allCast = scaffold("allcast", [TOPIC, "--all-cast"]);
check("--all-cast keeps the cast in every shot", allCast.scenes.every((s) => s.focus !== "none") && allCast.scenes.every((s) => s.layerStack[1].includes("Aryan:")));
const long = scaffold("long", [TOPIC, "--seconds", "90"]);
check("--seconds 90 -> 23 shots, 2760 frames (92 s, >= 90 s)", long.scenes.length === 23 && long.totalFrames === 2760 && long.seconds >= 90, `${long.scenes.length} / ${long.totalFrames}`);
const twos = scaffold("twos", [TOPIC, "--anim", "twos"]);
check("--anim twos draws the cast on twos", twos.scenes.every((s) => s.drawingRate === 2) && twos.sheet.includes("on twos"));
const myth = scaffold("myth", ["The myth of 10,000 hours"]);
check("genre auto-detect: myth", myth.scenes[0].genre === "myth", myth.scenes[0].genre);
const promo = scaffold("promo", ["Launch promo for my new chai brand", "--genre", "promo"]);
check("--genre promo wins", promo.scenes[0].genre === "promo");
const forced = scaffold("forced", [TOPIC, "--style", "newsprint", "--palette", "mono", "--backdrop", "city"]);
check("--palette / --backdrop override the preset family", forced.scenes.every((s) => s.palette === "mono" && s.backdrop === "city"));

// ---------------------------------------------------------------- named presets
// Presets live in <repo>/subskills/createv-*/ (source tree) or beside the skill
// as ~/.agents/skills/createv-*/ (installed copy).
const REPO_SUBS = path.resolve(__dirname, "..", "..", "subskills");
const INSTALLED_SKILLS = path.resolve(__dirname, "..", "..");
const SUBS = fs.existsSync(REPO_SUBS)
  ? REPO_SUBS
  : fs.existsSync(path.join(INSTALLED_SKILLS, "createv-ukiyoe", "SKILL.md"))
    ? INSTALLED_SKILLS
    : null;
if (SUBS) {
  console.log(`\nNamed presets (${SUBS === REPO_SUBS ? "subskills/" : "installed beside createv"})`);
  const dirs = fs
    .readdirSync(SUBS)
    .filter((d) => /^createv-/.test(d) && fs.existsSync(path.join(SUBS, d, "SKILL.md")))
    .sort();
  check("14 named presets installed as folders", dirs.length === 14, `${dirs.length}: ${dirs.join(", ")}`);
  let fmOk = true;
  let cmdOk = true;
  let routeOk = true;
  const routeFails = [];
  for (const d of dirs) {
    const md = fs.readFileSync(path.join(SUBS, d, "SKILL.md"), "utf8");
    const fm = md.match(/^---\r?\nname: (\S+)\r?\ndescription: "(.+)"\r?\nversion: /);
    if (!fm || fm[1] !== d || fm[2].length < 80) {
      fmOk = false;
      routeFails.push(`${d}: frontmatter`);
    }
    const cmd = md.match(/node "\$HOME\/\.agents\/skills\/createv\/scripts\/createv\.mjs" "<TOPIC>" ([^\r\n`]+)/);
    if (!cmd || !/--(style|genre) [a-z]+/.test(cmd[1])) {
      cmdOk = false;
      routeFails.push(`${d}: command`);
      continue;
    }
    const mStyle = cmd[1].match(/--style ([a-z]+)/);
    const mGenre = cmd[1].match(/--genre ([a-z]+)/);
    const presetFlags = [];
    if (mStyle) presetFlags.push("--style", mStyle[1]);
    if (mGenre) presetFlags.push("--genre", mGenre[1]);
    const proj = scaffold(`sub-${d}`, ["How the metro moves 100 people in one train", ...presetFlags]);
    const styleHit = mStyle ? proj.style === mStyle[1] : proj.style === "anime";
    const genreHit = mGenre ? proj.scenes[0].genre === mGenre[1] : true;
    if (!styleHit || !genreHit || proj.totalFrames < 1800 || proj.scenes.length < 15) {
      routeOk = false;
      routeFails.push(`${d}: style=${proj.style} genre=${proj.scenes[0].genre} frames=${proj.totalFrames}`);
    }
  }
  check("every preset has valid frontmatter (name = folder, description)", fmOk, routeFails.join("; "));
  check("every preset ships a copy-paste --style/--genre command", cmdOk, routeFails.join("; "));
  check("every preset routes to the right style/genre and 60 s+ plan", routeOk && routeFails.length === 0, routeFails.join("; "));

  const builder = path.resolve(__dirname, "..", "..", "tools", "build-subskills.mjs");
  if (fs.existsSync(builder)) {
    const r = spawnSync(process.execPath, [builder, "--check"], { encoding: "utf8" });
    check("generated presets match the catalog (build-subskills --check)", r.status === 0, (r.stdout || "") + (r.stderr || ""));
  }
  const inst = path.resolve(__dirname, "..", "..", "install.ps1");
  const instSh = path.resolve(__dirname, "..", "..", "install.sh");
  if (fs.existsSync(inst) || fs.existsSync(instSh)) {
    const psTxt = fs.existsSync(inst) ? fs.readFileSync(inst, "utf8") : "";
    const shTxt = fs.existsSync(instSh) ? fs.readFileSync(instSh, "utf8") : "";
    check("installers copy the named presets", psTxt.includes("subskills") && shTxt.includes("subskills"));
  }
} else {
  console.log("\nNamed presets — skipped: none found beside this skill (run install.ps1 / install.sh)");
}

// ---------------------------------------------------------------- report
try {
  fs.rmSync(ROOT, { recursive: true, force: true });
} catch {}

console.log(`\n${failed === 0 ? green("PASS") : red("FAIL")}  ${passed} passed, ${failed} failed${failed ? ":\n  - " + failures.join("\n  - ") : ""}\n`);
process.exit(failed === 0 ? 0 : 1);
