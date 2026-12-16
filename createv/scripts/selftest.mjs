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
 *   - cast looks: house defaults, --cast-aryan / --cast-meera / --cast / --cast-file,
 *     content/cast.json + src/castConfig.ts, L2 CAST carries the resolved look,
 *     the re-run without cast flags reuses cast.json, the style keeps cast colours
 *   - captions are English only and never empty
 *   - the explainer copy never embeds the raw topic in a verb frame
 *   - --help / --list-styles exit 0
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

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

function scaffold(name, args, opts = {}) {
  const out = opts.out || path.join(ROOT, name);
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
  let castFile = null;
  let castConfig = "";
  try {
    castFile = JSON.parse(fs.readFileSync(path.join(out, "content", "cast.json"), "utf8"));
  } catch {}
  try {
    castConfig = fs.readFileSync(path.join(out, "src", "castConfig.ts"), "utf8");
  } catch {}
  return { out, cfg, sheet, script, scenes, totalFrames: num("TOTAL_FRAMES"), seconds: num("SECONDS"), style, log: r.out, castFile, castConfig };
}

/** Parse the CAST object literal out of a generated castConfig.ts. */
function readCastConfig(src) {
  const m = src.match(/export const CAST: CastConfig = (\{[\s\S]*?\n\});/);
  return m ? JSON.parse(m[1]) : null;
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
check("alias --style sumi-e resolves to inkwash", alias.style === "inkwash" && alias.scenes.every((s) => ["ricepaper", "inkMist", "washi"].includes(s.palette)), alias.style + " " + [...new Set(alias.scenes.map((s) => s.palette))].join(","));
const INK_BY_STYLE = {
  inkwash: ["ricepaper", "inkMist", "washi"],
  riso: ["risoInk", "risoPop", "candy"],
  newsprint: ["press", "paperAge", "sand"],
};
for (const [sid, pals] of Object.entries(INK_BY_STYLE)) {
  const proj = scaffold(`fam-${sid}`, [TOPIC, "--style", sid]);
  const bds = sid === "inkwash" ? ["paper", "rooftop", "city", "room"] : sid === "riso" ? ["studio", "grid", "paper", "city"] : ["paper", "city", "studio", "room"];
  check(`${sid}: palettes/backdrops from the preset family`, proj.scenes.every((s) => pals.includes(s.palette) && bds.includes(s.backdrop)), [...new Set(proj.scenes.map((s) => `${s.palette}/${s.backdrop}`))].join(", "));
}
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

// ---------------------------------------------------------------- cast
console.log("\nCast looks (customisable per video)");
{
  const house = scaffold("house", [TOPIC]);
  const houseCast = readCastConfig(house.castConfig);
  check("house cast: cast.json + castConfig.ts written and identical", !!house.castFile?.cast && !!houseCast && JSON.stringify(house.castFile.cast) === JSON.stringify(houseCast));
  check("house Aryan: messy jet-black hair, round silver glasses, sage-green jacket, chai cup", houseCast?.aryan.hairStyle === "messy" && houseCast?.aryan.glasses === "round" && houseCast?.aryan.outfit === "jacket" && houseCast?.aryan.prop === "chai" && houseCast?.aryan.outfitPrimary === "#8fbf8f");
  check("house Meera: wavy hair, no glasses, cardigan, pastel-yellow hairclip, no prop", houseCast?.meera.hairStyle === "wavy" && houseCast?.meera.glasses === "none" && houseCast?.meera.outfit === "cardigan" && houseCast?.meera.accessory === "hairclip" && houseCast?.meera.prop === "none");
  check("L2 CAST carries the house descriptor (no 'CAST LOCK')", house.scenes.filter((s) => s.focus !== "none").every((s) => s.layerStack[1].startsWith("L2 CAST — Aryan: 22-year-old anime guy, fair skin, messy jet-black hair") && s.layerStack[1].includes("Meera: 21-year-old anime girl")) && !house.cfg.includes("CAST LOCK") && !house.sheet.includes("CAST LOCK"));
  check("cast-free beats say 'L2 CAST — none this beat'", house.scenes.filter((s) => s.focus === "none").every((s) => s.layerStack[1].startsWith("L2 CAST — none this beat")));
  check("scene sheet + script are headed with the cast summary", house.sheet.includes("**Cast (this video):**") && house.sheet.includes("Aryan: messy jet-black hair, round glasses, sage-green jacket, chai") && house.script.includes("**Cast (this video):**"));

  const custom = scaffold("custom", [
    TOPIC, "--style", "riso",
    "--cast-aryan", "silver messy hair, square glasses, red hoodie, blue jeans, no cup",
    "--cast-meera", "pink bob, green cardigan, round glasses, holding a book, fair skin, headphones",
  ]);
  const cc = readCastConfig(custom.castConfig);
  check("--cast-aryan: silver hair, square glasses, red hoodie, blue jeans, no prop", cc?.aryan.hair === "#cfd3da" && cc?.aryan.glasses === "square" && cc?.aryan.outfit === "hoodie" && cc?.aryan.outfitPrimary === "#d43a3a" && cc?.aryan.pants === "#3b6fd4" && cc?.aryan.prop === "none", JSON.stringify(cc?.aryan));
  check("--cast-meera: pink bob, green cardigan, round glasses, book, headphones", cc?.meera.hairStyle === "bob" && cc?.meera.hair === "#f472b6" && cc?.meera.outfit === "cardigan" && cc?.meera.outfitPrimary === "#22a06b" && cc?.meera.glasses === "round" && cc?.meera.prop === "book" && cc?.meera.accessory === "headphones", JSON.stringify(cc?.meera));
  check("custom cast merged with the house defaults for untouched fields", cc?.meera.skin === "#f8d9c0" && cc?.aryan.accessory === "none" && cc?.aryan.outfit !== cc?.meera.outfit);
  check("custom cast: L2 CAST + prompts name the custom look", custom.scenes.filter((s) => s.focus !== "none").every((s) => s.layerStack[1].includes("Aryan: 22-year-old anime guy, fair skin, messy silver hair, thin square silver glasses, red oversized hooded jacket") && s.layerStack[1].includes("Meera: 21-year-old anime girl, fair skin, chin-length bob pink hair") && s.layerStack[1].includes("charcoal headphones, holding a notebook")), custom.scenes[0].layerStack[1]);
  check("custom cast: no 'undefined' and castConfig matches cast.json", !custom.cfg.includes("undefined") && JSON.stringify(custom.castFile.cast) === JSON.stringify(cc));
  check("custom cast: beat prompts/sfx follow the cast's prop (no chai cup for an empty-handed Aryan)", custom.scenes.every((s) => !s.prompt.includes("chai cup") && !s.sfx.includes("chai")) && custom.scenes.some((s) => s.prompt.includes("Aryan stepping in hands on hips")), custom.scenes.find((s) => s.role === "pause")?.prompt);
  check("house cast keeps the chai wording", house.scenes.some((s) => s.prompt.includes("Aryan stepping in with a chai cup")) && house.scenes.some((s) => s.sfx.includes("chai cup clink")));
  check("style prints the world, not the cast: riso keeps the cast's own colours", custom.scenes.every((s) => s.prompt.includes("cast: Aryan: messy silver hair, square glasses, red hoodie | Meera: chin-length bob pink hair, round glasses, green cardigan, charcoal headphones, book, two-colour risograph print")) && custom.style === "riso", custom.scenes[0].prompt);

  const combined = scaffold("combined", [TOPIC, "--cast", "Aryan: spiky brown hair, navy kurta, square glasses; Meera: long black hair, teal kurti, bow"]);
  const cb = readCastConfig(combined.castConfig);
  check("--cast 'Aryan: …; Meera: …' restyles both hosts", cb?.aryan.hairStyle === "spiky" && cb?.aryan.outfit === "kurta" && cb?.aryan.glasses === "square" && cb?.meera.hairStyle === "long" && cb?.meera.outfit === "kurti" && cb?.meera.accessory === "bow", JSON.stringify({ a: cb?.aryan.hairStyle, ao: cb?.aryan.outfit, m: cb?.meera.hairStyle, mo: cb?.meera.outfit, acc: cb?.meera.accessory }));

  const jsonFile = path.join(ROOT, "my-cast.json");
  fs.writeFileSync(jsonFile, JSON.stringify({ aryan: { hair: "#7a4a2a", hairStyle: "slick", glasses: "none", outfit: "shirt", outfitPrimary: "#e8e2d0", outfitDark: "#b9b3a0", outfitLine: "#8a8470", accessory: "cap", accessoryColor: "#1e3a8a", prop: "coffee" }, meera: { skin: "#7a4a2e", hair: "#1c1c24", hairLight: "#6b5236", accessory: "none", prop: "phone" } }), "utf8");
  const fromFile = scaffold("fromfile", [TOPIC, "--cast-file", jsonFile]);
  const ff = readCastConfig(fromFile.castConfig);
  check("--cast-file overrides any field and derives the rest", ff?.aryan.hair === "#7a4a2a" && ff?.aryan.hairStyle === "slick" && ff?.aryan.glasses === "none" && ff?.aryan.outfit === "shirt" && ff?.aryan.accessory === "cap" && ff?.aryan.prop === "coffee" && ff?.meera.skin === "#7a4a2e" && ff?.meera.accessory === "none" && ff?.meera.prop === "phone" && ff?.aryan.skin === "#f3c9a6" && ff?.aryan.hairLight !== "#7a4a2a", JSON.stringify(ff?.aryan));
  const badFile = cli([TOPIC, "--out", path.join(ROOT, "badfile"), "--cast-file", path.join(ROOT, "nope.json"), "--no-audio", "--no-install"]);
  check("missing --cast-file fails loudly", badFile.code !== 0 && badFile.out.includes("--cast-file not found"));

  // re-running the same project without cast flags reuses content/cast.json
  const rerun = scaffold("custom-again", [TOPIC, "--style", "riso"], { out: custom.out });
  const rr = readCastConfig(rerun.castConfig);
  check("re-run without cast flags reuses content/cast.json", rr?.aryan.outfit === "hoodie" && rr?.meera.accessory === "headphones" && rerun.scenes.filter((s) => s.focus !== "none").every((s) => s.layerStack[1].includes("red oversized hooded jacket")));

  const bad = cli([TOPIC, "--out", path.join(ROOT, "x"), "--cast-aryan", "zzzqqq", "--no-audio", "--no-install"]);
  check("unrecognised cast description warns (does not crash)", bad.code === 0 && bad.out.includes("recognised no look field"));

  const templateCast = path.join(__dirname, "..", "template", "src", "cast.ts");
  const templateCfg = path.join(__dirname, "..", "template", "src", "castConfig.ts");
  check("template ships src/cast.ts + default src/castConfig.ts", fs.existsSync(templateCast) && fs.existsSync(templateCfg) && fs.readFileSync(templateCfg, "utf8").includes("export const CAST: CastConfig = DEFAULT_CAST;") && fs.readFileSync(templateCast, "utf8").includes("export interface CastLook"));
  const helpers = await import(pathToFileURL(path.join(__dirname, "cast.mjs")).href);
  const dflt = helpers.resolveCast({});
  const desc = helpers.castPromptLine(dflt.cast);
  check("cast.mjs: default descriptor matches the house look", desc.startsWith("Aryan: 22-year-old anime guy, fair skin, messy jet-black hair with soft brown highlights, thin round silver glasses, sage-green oversized utility jacket over a jet-black top, holding a warm white ceramic chai cup.") && desc.includes("Meera: 21-year-old anime girl, fair skin, shoulder-length wavy dark-brown hair, no glasses, cream-and-lavender oversized open cardigan over a white top, pastel-yellow hairclip, empty-handed."));
}

// ---------------------------------------------------------------- docs / previews
{
  const repo = path.resolve(__dirname, "..", "..");
  const readme = path.join(repo, "README.md");
  const helpers = await import(pathToFileURL(path.join(__dirname, "cast.mjs")).href);
  const stylesMod = await import(pathToFileURL(path.join(__dirname, "..", "styles.mjs")).href);
  if (fs.existsSync(readme)) {
    console.log("\nDocs & previews (repo)");
    const md = fs.readFileSync(readme, "utf8");
    const guide = fs.readFileSync(path.join(__dirname, "..", "references", "style-library.md"), "utf8");
    const imgs = [...md.matchAll(/docs\/previews\/([\w-]+\.jpg)/g)].map((m) => m[1]);
    const missing = [...new Set(imgs)].filter((f) => !fs.existsSync(path.join(repo, "docs", "previews", f)));
    check("README preview images exist (hero + one per style)", imgs.includes("hero.jpg") && ["anime", "inkwash", "ukiyoe", "riso", "blueprint", "newsprint"].every((s) => imgs.includes(`${s}.jpg`)) && missing.length === 0, missing.join(", "));
    check("README no longer calls the cast locked", !/\blocked (cast|character|Aryan|colours)/i.test(md) && !md.includes("The locked cast"));
    check("README credits keep the craft sources and never name the upstream skill families", md.includes("Lemo-Opuscar") && md.includes("remotion-dev/skills") && !/dhruvjainin|vyralcontent|win4r/.test(md));
    check("style library documents all six presets + Lemo slugs", Object.values(stylesMod.STYLES).every((s) => guide.includes(s.id) && guide.includes(s.lemo)), "");
    check("README documents the cast flags", md.includes("--cast-aryan") && md.includes("--cast-meera") && md.includes("--cast-file"));
  }
}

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
