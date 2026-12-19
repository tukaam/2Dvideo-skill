/**
 * style.ts — the renderer half of the /createv style presets.
 *
 * `createv --style <id>` writes `STYLE` into src/scenesConfig.ts. That id picks a
 * skin here: the paper, duotone, halftone or drafting-grid treatment plus the
 * caption typeface. The generator half (palettes, backdrops, prompt lines) lives
 * in createv/styles.mjs — the ids must stay in sync.
 *
 * Every preset is a *treatment*, not a filter dump: one paper stock, one ink or
 * duotone bias, one motif drawn from the print process itself (brush + seal,
 * woodblock wave + print frame, riso dots + misregistration, drafting grid +
 * wireframe, masthead + stamp), and a caption voice. The motif sits under the
 * cast so the world is the print and the cast keeps its configured colours.
 */

export type StyleId =
  | "anime"
  | "inkwash"
  | "ukiyoe"
  | "riso"
  | "blueprint"
  | "newsprint";

export interface Skin {
  id: StyleId;
  /** Lemo-Opuscar style this channels (for credits + docs) */
  lemo: string;
  label: string;
  paper?: { base: string; opacity: number; fiber: number };
  duotone?: {
    shadow: string;
    shadowOpacity: number;
    light: string;
    lightOpacity: number;
  };
  /** second ink plate, nudged out of register — the giveaway of print styles */
  plate?: { color: string; opacity: number; dx: number; dy: number };
  halftone?: { color: string; opacity: number; size: number; gap: number };
  grid?: { color: string; opacity: number; size: number };
  /** rgb triple for the caption scrim, so it reads as ink, not a grey band */
  scrim: string;
  /**
   * Light stock: the caption is printed in dark ink on the sheet, so the scrim
   * is dropped entirely. White type over a cream woodblock would need a grey
   * slab under it, and that slab is what makes a print style look like a filter.
   */
  lightCaption?: boolean;
  /** ink bleed: soft dark edges pulled in from the frame border */
  edge?: { color: string; opacity: number; inset: number };
  grain: number;
  vignette: number;
  caption: {
    font: string;
    weight: number;
    color: string;
    /** Aryan / Meera character-coding, kept in every style */
    highlightA: string;
    highlightM: string;
    shadow: string;
  };
}

const SANS = '"Arial", "Helvetica Neue", Helvetica, sans-serif';
const SERIF = '"Georgia", "Palatino Linotype", "Times New Roman", serif';
const MONO = '"Consolas", "Courier New", monospace';

export const SKINS: Record<StyleId, Skin> = {
  anime: {
    id: "anime",
    lemo: "cel-anime-80s",
    label: "2D anime",
    scrim: "8,10,24",
    grain: 0.05,
    vignette: 0.18,
    caption: {
      font: SANS,
      weight: 800,
      color: "#ffffff",
      highlightA: "#3dfff0",
      highlightM: "#ffd27a",
      shadow: "0 3px 8px rgba(0,0,0,0.85), 0 0 18px rgba(0,0,0,0.55)",
    },
  },

  inkwash: {
    id: "inkwash",
    lemo: "ink-wash",
    label: "Ink wash",
    paper: { base: "#f1e6cf", opacity: 0.42, fiber: 0.13 },
    duotone: { shadow: "#1f2c38", shadowOpacity: 0.12, light: "#fff6e0", lightOpacity: 0.34 },
    scrim: "26,38,52",
    lightCaption: true,
    edge: { color: "#0b1218", opacity: 0.3, inset: 20 },
    grain: 0.12,
    vignette: 0.22,
    caption: {
      font: SERIF,
      weight: 700,
      color: "#17242f",
      highlightA: "#1d6f63",
      highlightM: "#a8500f",
      shadow: "0 0 2px rgba(255,250,238,0.9), 0 3px 0 rgba(255,250,238,0.55)",
    },
  },

  ukiyoe: {
    id: "ukiyoe",
    lemo: "ukiyoe",
    label: "Ukiyo-e",
    paper: { base: "#f1ddb3", opacity: 0.46, fiber: 0.15 },
    duotone: { shadow: "#162a50", shadowOpacity: 0.11, light: "#ffeec2", lightOpacity: 0.3 },
    plate: { color: "#b8362c", opacity: 0.06, dx: 5, dy: 4 },
    scrim: "30,42,71",
    lightCaption: true,
    edge: { color: "#14203a", opacity: 0.26, inset: 18 },
    grain: 0.09,
    vignette: 0.2,
    caption: {
      font: SERIF,
      weight: 800,
      color: "#16264a",
      highlightA: "#1a6a5e",
      highlightM: "#b8362c",
      shadow: "0 0 2px rgba(255,247,228,0.95), 0 3px 0 rgba(255,247,228,0.6)",
    },
  },

  riso: {
    id: "riso",
    lemo: "risograph",
    label: "Risograph",
    paper: { base: "#fff1e0", opacity: 0.4, fiber: 0.09 },
    duotone: { shadow: "#ff2f7a", shadowOpacity: 0.14, light: "#2ad2e0", lightOpacity: 0.22 },
    plate: { color: "#ff2f7a", opacity: 0.07, dx: 6, dy: -5 },
    scrim: "18,32,58",
    lightCaption: true,
    halftone: { color: "#12203a", opacity: 0.09, size: 2.2, gap: 9 },
    grain: 0.09,
    vignette: 0.12,
    caption: {
      font: SANS,
      weight: 900,
      color: "#161f38",
      highlightA: "#0c6e80",
      highlightM: "#d6115a",
      shadow: "3px 3px 0 rgba(255,47,122,0.42), -3px -3px 0 rgba(18,169,189,0.38)",
    },
  },

  blueprint: {
    id: "blueprint",
    lemo: "blueprint",
    label: "Blueprint",
    duotone: { shadow: "#041d47", shadowOpacity: 0.44, light: "#3f8fff", lightOpacity: 0.2 },
    grid: { color: "#cfe9ff", opacity: 0.34, size: 40 },
    scrim: "4,18,42",
    edge: { color: "#02122e", opacity: 0.52, inset: 24 },
    grain: 0.05,
    vignette: 0.38,
    caption: {
      font: MONO,
      weight: 800,
      color: "#eaf4ff",
      highlightA: "#7fe6ff",
      highlightM: "#ffd27a",
      shadow: "0 3px 8px rgba(2,12,32,0.9), 0 0 18px rgba(2,12,32,0.6)",
    },
  },

  newsprint: {
    id: "newsprint",
    lemo: "halftone-dossier",
    label: "Newsprint",
    paper: { base: "#efe4ca", opacity: 0.55, fiber: 0.15 },
    duotone: { shadow: "#2a2014", shadowOpacity: 0.16, light: "#fff4dc", lightOpacity: 0.22 },
    plate: { color: "#a8261c", opacity: 0.05, dx: -4, dy: 5 },
    halftone: { color: "#1d160d", opacity: 0.13, size: 2.5, gap: 9 },
    scrim: "26,19,11",
    lightCaption: true,
    edge: { color: "#1a130b", opacity: 0.3, inset: 18 },
    grain: 0.13,
    vignette: 0.24,
    caption: {
      font: SERIF,
      weight: 800,
      color: "#1c150d",
      highlightA: "#0e6359",
      highlightM: "#a8261c",
      shadow: "0 0 2px rgba(255,250,240,0.9), 0 2px 0 rgba(255,250,240,0.5)",
    },
  },
};

export function getSkin(id?: string | null): Skin {
  if (id && (SKINS as Record<string, Skin>)[id]) return (SKINS as Record<string, Skin>)[id];
  return SKINS.anime;
}
