#!/usr/bin/env node
/**
 * build-subskills.mjs — generates the thin named skills under subskills/.
 *
 *   node tools/build-subskills.mjs           write subskills/createv-*\/SKILL.md
 *   node tools/build-subskills.mjs --check   exit 1 if anything on disk is stale
 *
 * Source of truth: tools/subskills.mjs (catalog) + createv/styles.mjs (looks) +
 * the GENRES table in createv/scripts/createv.mjs (beat names). Every SKILL.md
 * under subskills/ is generated — do not edit those by hand.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STYLES } from "../createv/styles.mjs";
import { STYLE_SKILLS, GENRE_SKILLS } from "./subskills.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "subskills");
const CLI_SRC = path.join(ROOT, "createv", "scripts", "createv.mjs");
const CHECK = process.argv.includes("--check");

const CLI = 'node "$HOME/.agents/skills/createv/scripts/createv.mjs"';
const REL_CLI = "node ../../createv/scripts/createv.mjs";
const LOAD_LINE =
  "**Load the main skill** — load `createv` (or read its `SKILL.md`: `../createv/SKILL.md` when installed, `../../createv/SKILL.md` in a repo checkout) and follow its pipeline. Start with its **Agent quick start**.";

/** Beat names straight from the generator's GENRES table (keeps docs in sync). */
function readGenreBeats() {
  const src = fs.readFileSync(CLI_SRC, "utf8");
  const block = src.match(/const GENRES = \{([\s\S]*?)\n\};/);
  if (!block) throw new Error("Could not find the GENRES table in createv/scripts/createv.mjs");
  const beats = {};
  const re = /^ {2}(\w+): \{\s*\n\s*roles: \[[^\]]*\],\s*\n\s*names: (\[[^\]]*\])/gm;
  let m;
  while ((m = re.exec(block[1]))) beats[m[1]] = JSON.parse(m[2]);
  return beats;
}

const GENRE_BEATS = readGenreBeats();

const slugify = (s) => {
  const full = s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (full.length <= 36) return full || "short";
  const cut = full.slice(0, 36);
  return (cut.includes("-") ? cut.slice(0, cut.lastIndexOf("-")) : cut).replace(/-+$/g, "") || "short";
};

function frontmatter(name, description) {
  // YAML double-quoted scalar: escape backslashes and quotes.
  const desc = description.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return `---\nname: ${name}\ndescription: "${desc}"\nversion: 1.0.0\n---\n`;
}

function castLockLine() {
  return "**Cast** — Aryan and Meera come from `createv/template/assets/HeroCharacter.tsx` and `Meera.tsx` and read the look from `src/castConfig.ts` (house look by default; restyle per video with `--cast-aryan` / `--cast-meera` / `--cast` / `--cast-file`, see `createv/references/cast-bible.md`). Never redraw them; the style prints the world, not the cast.";
}

// ---------------------------------------------------------------- style skills
function styleSkill(id, cfg) {
  const s = STYLES[id];
  if (!s) throw new Error(`STYLE_SKILLS.${id} does not exist in createv/styles.mjs`);
  const name = `createv-${id}`;
  const desc =
    `${cfg.title} look preset for the createv video factory. Use when the user asks for ` +
    `${cfg.triggers.slice(0, 4).join(", ")} or runs \`/${name} "<topic>"\`. ` +
    `Thin preset: load the \`createv\` skill and run its scaffolder with \`--style ${id}\` to get a 60 s+ ` +
    `vertical 9:16 Short (1080x1920, 30 fps) with the recurring Aryan & Meera cast (house look or restyled via --cast flags), English subtitles and a language-aware Kitten TTS voiceover.`;
  const ex = cfg.examples
    .map((t) => `${CLI} "${t}" --style ${id} --out ./out/${slugify(t)} --render`)
    .join("\n");

  return `${frontmatter(name, desc)}
# /${name} — ${cfg.title} short

> **Named preset of \`/createv\`.** It does not change the pipeline — it pins the look and hands you the exact command. The cast (house look or restyled with \`--cast-*\`), 60 s minimum, layered 2D animation, audio and QA gate come from the main \`createv\` skill.

**The look:** ${cfg.tagline}

## When to use it
- The user asks for one of these looks — ${cfg.triggers.map((t) => `**${t}**`).join(" · ")} — or runs \`/${name} "<topic>"\`.
- The topic fits: ${cfg.when}

## Run it (3 steps)
1. ${LOAD_LINE}
2. **Scaffold + render** with this preset:
   \`\`\`bash
   ${CLI} "<TOPIC>" --style ${id} --render
   \`\`\`
   Not installed at \`~/.agents/skills/createv\`? From a repo checkout run \`${REL_CLI} "<TOPIC>" --style ${id} --render\` (paths relative to this skill's folder). Output lands in \`./out/<slug>/video.mp4\`; pass \`--out ./out/my-cut\` to choose the folder.
3. **Verify by looking** — apply \`createv/references/qa-checklist.md\` (format, English subtitles in every shot, cast matches the requested look, style treatment visible, motion in every shot, non-silent audio in the right language tag, loop seam) and open the extracted frames before reporting done.

**Look proof before the full render:** swap \`--render\` for \`--still --frame 45\` (one PNG at \`out/<slug>/out/still.png\`) or use \`--render --frames 0-90\` for the first 3 seconds.

## What this preset pins
| Setting | Value |
|---|---|
| \`--style\` | \`${s.id}\` — ${s.label} (Lemo-Opuscar: \`${s.lemo}\`) |
| Palettes it draws from | ${s.palettes.map((p) => `\`${p}\``).join(", ")} |
| Backdrops it draws from | ${s.backdrops.map((b) => `\`${b}\``).join(", ")} |
| Art direction (L11) | ${s.sheet} |
| Avoid list (L12) | ${s.avoid} |
| Captions | ${cfg.captions} |
| Suggested \`--genre\` | ${cfg.suggestedGenre} (omit to auto-detect) |
| Length | 60 s minimum = 15+ shots of 4 s; \`--seconds 90\` gives 23 shots (92 s) |
| Voice | English by default; Hindi when the prompt says "in Hindi" or you pass \`--lang hi\` |
| Subtitles | English, always |

## Good first topics for this skill
\`\`\`bash
${ex}
\`\`\`

## Useful tweaks
- \`--genre ${Object.keys(GENRE_SKILLS).join("|")}\` — pick the story shape.
- \`--style ${id}\` is already applied — add \`--palette <key>\` / \`--backdrop <key>\` only when you deliberately want to force one (the lists above are the preset's family).
- \`--seconds 90\` — longer cut; \`--anim smooth|twos|threes|auto\` — cast drawing rate; \`--all-cast\` — keep Aryan & Meera in every shot.
- \`--cast-aryan "<text>"\` / \`--cast-meera "<text>"\` / \`--cast "Aryan: ...; Meera: ..."\` / \`--cast-file <json>\` — restyle the cast for this video (default: house looks).
- \`--lang hi\` (or "in Hindi" in the topic) — Hindi voiceover, subtitles stay English; \`--dual-audio\` adds a second track.
- \`--no-audio\` / \`--no-install\` / \`--still\` — fast drafts and CI checks.
${cfg.tips.map((t) => `- ${t}`).join("\n")}

## Do not change
- ${castLockLine()}
- **Format** — 1080x1920 (9:16), 30 fps, 60 s minimum (1800+ frames).
- **English subtitles** in every shot, whatever the voiceover language.
- **No watermark, logo or brand tag.**
- **Verify by looking** at rendered frames before calling the video done.
`;
}

// ---------------------------------------------------------------- genre skills
function genreSkill(id, cfg) {
  const beats = GENRE_BEATS[id];
  if (!beats) throw new Error(`GENRE_SKILLS.${id} is not a genre in createv/scripts/createv.mjs`);
  const name = `createv-${id}`;
  const desc =
    `${cfg.title} preset for the createv video factory. Use when the user wants ` +
    `${cfg.triggers.slice(0, 4).join(", ")} or runs \`/${name} "<topic>"\`. ` +
    `Thin preset: load the \`createv\` skill and run its scaffolder with \`--genre ${id}\` ` +
    `(suggested look: ${cfg.suggestedStyle}) to get a 60 s+ vertical 9:16 Short (1080x1920, 30 fps) with the recurring Aryan & Meera cast (house look or restyled via --cast flags), English subtitles and a language-aware Kitten TTS voiceover.`;
  const ex = cfg.examples
    .map((t) => `${CLI} "${t}" --genre ${id} --out ./out/${slugify(t)} --render`)
    .join("\n");

  return `${frontmatter(name, desc)}
# /${name} — ${cfg.title} short

> **Named preset of \`/createv\`.** It does not change the pipeline — it pins the story shape and hands you the exact command. The cast (house look or restyled with \`--cast-*\`), 60 s minimum, layered 2D animation, audio and QA gate come from the main \`createv\` skill.

**The shape:** ${cfg.tagline}

## When to use it
- The user asks for one of these — ${cfg.triggers.map((t) => `**${t}**`).join(" · ")} — or runs \`/${name} "<topic>"\`.
- The topic fits: ${cfg.when}

## Run it (3 steps)
1. ${LOAD_LINE}
2. **Scaffold + render** with this preset:
   \`\`\`bash
   ${CLI} "<TOPIC>" --genre ${id} --render
   \`\`\`
   Not installed at \`~/.agents/skills/createv\`? From a repo checkout run \`${REL_CLI} "<TOPIC>" --genre ${id} --render\` (paths relative to this skill's folder). Output lands in \`./out/<slug>/video.mp4\`; pass \`--out ./out/my-cut\` to choose the folder.
3. **Verify by looking** — apply \`createv/references/qa-checklist.md\` (format, English subtitles in every shot, cast matches the requested look, style treatment visible, motion in every shot, non-silent audio in the right language tag, loop seam) and open the extracted frames before reporting done.

**Look proof before the full render:** swap \`--render\` for \`--still --frame 45\` (one PNG at \`out/<slug>/out/still.png\`) or use \`--render --frames 0-90\` for the first 3 seconds.

## What this preset pins
| Setting | Value |
|---|---|
| \`--genre\` | \`${id}\` — ${cfg.title} |
| Story beats | ${beats.join(" → ")} |
| Shot plan | 10 story beats woven into 15+ shots of 4 s = **60 s minimum** (1800 frames) |
| Suggested \`--style\` | ${cfg.suggestedStyle} (omit for the default \`anime\` look) |
| Drawing rate | default \`smooth\` (on ones); \`--anim auto\` picks the hold rate for this genre |
| Length | 60 s minimum; \`--seconds 90\` gives 23 shots (92 s) |
| Voice | English by default; Hindi when the prompt says "in Hindi" or you pass \`--lang hi\` |
| Subtitles | English, always |

## Good first topics for this skill
\`\`\`bash
${ex}
\`\`\`

## Useful tweaks
- \`--style anime|inkwash|ukiyoe|riso|blueprint|newsprint\` — pick the look (or load the matching \`createv-<style>\` skill).
- \`--genre ${id}\` is already applied.
- \`--seconds 90\` — longer cut; \`--anim smooth|twos|threes|auto\` — cast drawing rate; \`--all-cast\` — keep Aryan & Meera in every shot.
- \`--cast-aryan "<text>"\` / \`--cast-meera "<text>"\` / \`--cast "Aryan: ...; Meera: ..."\` / \`--cast-file <json>\` — restyle the cast for this video (default: house looks).
- \`--lang hi\` (or "in Hindi" in the topic) — Hindi voiceover, subtitles stay English; \`--dual-audio\` adds a second track.
- \`--no-audio\` / \`--no-install\` / \`--still\` — fast drafts and CI checks.
${cfg.tips.map((t) => `- ${t}`).join("\n")}

## Do not change
- ${castLockLine()}
- **Format** — 1080x1920 (9:16), 30 fps, 60 s minimum (1800+ frames).
- **English subtitles** in every shot, whatever the voiceover language.
- **No watermark, logo or brand tag.**
- **Verify by looking** at rendered frames before calling the video done.
`;
}

// ---------------------------------------------------------------- write / check
const files = {};
for (const [id, cfg] of Object.entries(STYLE_SKILLS)) files[`createv-${id}/SKILL.md`] = styleSkill(id, cfg);
for (const [id, cfg] of Object.entries(GENRE_SKILLS)) files[`createv-${id}/SKILL.md`] = genreSkill(id, cfg);

// Guard against a style and a genre claiming the same skill name.
const names = Object.keys(files).map((f) => f.split("/")[0]);
if (new Set(names).size !== names.length) throw new Error("Style and genre skills share a name");

if (CHECK) {
  const stale = [];
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(OUT, rel);
    if (!fs.existsSync(abs) || fs.readFileSync(abs, "utf8") !== content) stale.push(rel);
  }
  const onDisk = fs.existsSync(OUT)
    ? fs.readdirSync(OUT).filter((d) => fs.existsSync(path.join(OUT, d, "SKILL.md")))
    : [];
  for (const d of onDisk) {
    if (!files[`${d}/SKILL.md`]) stale.push(`${d}/SKILL.md (orphan)`);
  }
  if (stale.length) {
    console.error(`Sub-skills are stale — run: node tools/build-subskills.mjs\n  ${stale.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`sub-skills ✓ ${names.length} files match the catalog`);
  process.exit(0);
}

fs.mkdirSync(OUT, { recursive: true });
if (fs.existsSync(OUT)) {
  for (const d of fs.readdirSync(OUT)) {
    if (/^createv-/.test(d) && !files[`${d}/SKILL.md`]) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });
  }
}
for (const [rel, content] of Object.entries(files)) {
  const abs = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, "utf8");
}
console.log(`Wrote ${names.length} sub-skills to ${path.relative(ROOT, OUT)}/`);
console.log("  styles: " + Object.keys(STYLE_SKILLS).map((s) => `createv-${s}`).join(", "));
console.log("  genres: " + Object.keys(GENRE_SKILLS).map((g) => `createv-${g}`).join(", "));
