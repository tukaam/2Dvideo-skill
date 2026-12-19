/**
 * styles.mjs — visual style presets for /createv.
 *
 * Each preset channels one style from the Lemo-Opuscar library
 * (github.com/lemomo-ai/lemo-opuscar, ~100 styles) as a treatment this Remotion
 * template can actually render: the palettes it draws from, the backdrops it
 * prefers, the art-direction line it puts in the scene sheet, and which overlay
 * skin (paper, duotone, halftone, grid) the renderer applies.
 *
 * The renderer half lives in template/src/style.ts — the ids must match. If you
 * add a preset here, add the matching skin there (and vice versa).
 */

export const STYLES = {
  anime: {
    id: "anime",
    label: "2D anime (default)",
    lemo: "cel-anime-80s",
    blurb: "90s TV-anime cel look: clean lineart, two-tone shading, warm rim light.",
    palettes: ["candy", "cafe", "sunset", "pastel", "sand", "forest", "midnight", "cyber", "monsoon", "mono"],
    backdrops: ["room", "city", "rooftop", "studio", "transit", "grid", "paper", "space"],
    grade: null,
    sheet: "clean lineart, flat cel shading, 90s retro anime, Shinkai lighting",
    avoid: "no 3D CGI, no painterly brushwork, no halftone dots",
    aliases: ["anime", "cel", "default", "house"],
  },

  inkwash: {
    id: "inkwash",
    label: "Ink wash (sumi-e)",
    lemo: "ink-wash",
    blurb: "Rice paper and ink: soft wet edges, wide empty space, one accent seal.",
    palettes: ["ricepaper", "inkMist", "washi"],
    backdrops: ["paper", "rooftop", "city", "room"],
    grade: "cool",
    sheet: "sumi-e ink wash on rice paper, wet bleeding edges, generous negative space, no hard fills",
    avoid: "no glossy gradients, no neon, no dense detail, no halftone",
    aliases: ["ink", "sumi", "sumi-e", "wash"],
  },

  ukiyoe: {
    id: "ukiyoe",
    label: "Ukiyo-e woodblock",
    lemo: "ukiyoe",
    blurb: "Edo woodblock print: indigo, vermilion and cream, flat planes, bold outline.",
    palettes: ["washi", "sand", "sunset"],
    backdrops: ["rooftop", "city", "paper", "studio"],
    grade: "warm",
    sheet: "ukiyo-e woodblock print, flat indigo and vermilion planes, carved outline, washi paper grain",
    avoid: "no soft airbrush shading, no 3D lighting, no photo texture",
    aliases: ["ukiyo-e", "woodblock", "edo", "hokusai"],
  },

  riso: {
    id: "riso",
    label: "Risograph print",
    lemo: "risograph",
    blurb: "Two-ink riso: fluorescent pink and teal, visible misregistration, paper tooth.",
    palettes: ["risoInk", "risoPop", "candy"],
    backdrops: ["studio", "grid", "paper", "city"],
    grade: "neon",
    sheet: "two-colour risograph print, fluoro pink and teal inks, slight misregistration, halftone dots",
    avoid: "no full-colour gradients, no glossy 3D, no airbrush",
    aliases: ["risograph", "riso-print", "print"],
  },

  blueprint: {
    id: "blueprint",
    label: "Blueprint / CAD",
    lemo: "blueprint",
    blurb: "Engineering blueprint: cyan grid, white linework, callout boxes.",
    palettes: ["draft", "midnight", "mono"],
    backdrops: ["grid", "studio", "space"],
    grade: "cool",
    sheet: "engineering blueprint, cyan drafting grid, white line work, technical callouts",
    avoid: "no painterly shading, no warm palette, no halftone",
    aliases: ["cad", "drafting", "schematic", "plan"],
  },

  newsprint: {
    id: "newsprint",
    label: "Newsprint / dossier",
    lemo: "halftone-dossier",
    blurb: "Cheap newsprint and a red stamp: halftone, tight crops, headline serif.",
    palettes: ["press", "paperAge", "sand"],
    backdrops: ["paper", "city", "studio", "room"],
    grade: "noir",
    sheet: "newsprint halftone print, sepia ink on cheap stock, red editor stamp, headline serif",
    avoid: "no colour glow, no cel shading, no neon",
    aliases: ["news", "dossier", "halftone", "newspaper"],
  },
};

export const DEFAULT_STYLE = "anime";
export const STYLE_IDS = Object.keys(STYLES);

/** Resolve `--style` by id, Lemo slug or alias. Returns null when unknown. */
export function resolveStyle(name) {
  if (!name || name === true) return STYLES[DEFAULT_STYLE];
  const key = String(name).trim().toLowerCase();
  if (STYLES[key]) return STYLES[key];
  const hit = Object.values(STYLES).find(
    (s) =>
      s.lemo === key ||
      s.id === key ||
      (s.aliases || []).includes(key) ||
      s.label.toLowerCase() === key
  );
  return hit || null;
}

export function styleList() {
  return Object.values(STYLES)
    .map((s) => `  ${s.id.padEnd(10)} ${s.label.padEnd(24)} (${s.lemo}) — ${s.blurb}`)
    .join("\n");
}
