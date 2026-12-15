/**
 * style.ts — the renderer half of the /createv style presets.
 *
 * `createv --style <id>` writes `STYLE` into src/scenesConfig.ts. That id picks a
 * skin here: the paper, duotone, halftone or drafting-grid overlay plus the
 * caption typeface. The generator half (palettes, backdrops, prompt lines) lives
 * in createv/styles.mjs — the ids must stay in sync.
 *
 * Every preset is a *treatment*, not a filter dump: one texture, one colour
 * bias, one type voice, and at most a two-plate offset. If a skin needs three
 * overlays to read, it is too heavy.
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
    paper: { base: "#f2ebd9", opacity: 0.22, fiber: 0.07 },
    duotone: { shadow: "#1b3149", shadowOpacity: 0.2, light: "#fdf8e9", lightOpacity: 0.12 },
    scrim: "26,38,52",
    lightCaption: true,
    edge: { color: "#0d1620", opacity: 0.55, inset: 26 },
    grain: 0.1,
    vignette: 0.4,
    caption: {
      font: SERIF,
      weight: 700,
      color: "#16273d",
      highlightA: "#1d6f63",
      highlightM: "#a8500f",
      shadow: "0 0 2px rgba(255,250,238,0.9), 0 3px 0 rgba(255,250,238,0.55)",
    },
  },

  ukiyoe: {
    id: "ukiyoe",
    lemo: "ukiyoe",
    label: "Ukiyo-e",
    paper: { base: "#f3e2be", opacity: 0.24, fiber: 0.1 },
    duotone: { shadow: "#1b3560", shadowOpacity: 0.18, light: "#fff0cd", lightOpacity: 0.16 },
    plate: { color: "#b8362c", opacity: 0.07, dx: 5, dy: 4 },
    scrim: "30,42,71",
    lightCaption: true,
    edge: { color: "#16233d", opacity: 0.5, inset: 30 },
    grain: 0.08,
    vignette: 0.34,
    caption: {
      font: SERIF,
      weight: 800,
      color: "#1b2c4a",
      highlightA: "#1a6a5e",
      highlightM: "#b8362c",
      shadow: "0 0 2px rgba(255,247,228,0.95), 0 3px 0 rgba(255,247,228,0.6)",
    },
  },

  riso: {
    id: "riso",
    lemo: "risograph",
    label: "Risograph",
    paper: { base: "#fff2e4", opacity: 0.16, fiber: 0.05 },
    duotone: { shadow: "#ff2f7a", shadowOpacity: 0.14, light: "#22c4d6", lightOpacity: 0.12 },
    plate: { color: "#ff2f7a", opacity: 0.1, dx: 6, dy: -5 },
    scrim: "18,32,58",
    lightCaption: true,
    halftone: { color: "#12203a", opacity: 0.12, size: 3, gap: 6 },
    grain: 0.07,
    vignette: 0.22,
    caption: {
      font: SANS,
      weight: 900,
      color: "#161f38",
      highlightA: "#0f7f91",
      highlightM: "#e4145f",
      shadow: "3px 3px 0 rgba(255,47,122,0.4), -3px -3px 0 rgba(34,196,214,0.35)",
    },
  },

  blueprint: {
    id: "blueprint",
    lemo: "blueprint",
    label: "Blueprint",
    duotone: { shadow: "#052759", shadowOpacity: 0.3, light: "#3782f0", lightOpacity: 0.16 },
    grid: { color: "#d3e9ff", opacity: 0.16, size: 56 },
    scrim: "4,18,42",
    edge: { color: "#02132f", opacity: 0.5, inset: 24 },
    grain: 0.05,
    vignette: 0.36,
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
    paper: { base: "#eee5d1", opacity: 0.24, fiber: 0.06 },
    duotone: { shadow: "#2f2519", shadowOpacity: 0.13, light: "#fffdf4", lightOpacity: 0.1 },
    plate: { color: "#a8261c", opacity: 0.07, dx: -4, dy: 5 },
    halftone: { color: "#1d160d", opacity: 0.14, size: 3, gap: 7 },
    scrim: "26,19,11",
    edge: { color: "#1a130b", opacity: 0.45, inset: 22 },
    grain: 0.13,
    vignette: 0.3,
    caption: {
      font: SERIF,
      weight: 800,
      color: "#fffaf0",
      highlightA: "#9fe8de",
      highlightM: "#ffcf8b",
      shadow: "0 3px 0 rgba(36,28,18,0.75), 0 0 20px rgba(36,28,18,0.55)",
    },
  },
};

export function getSkin(id?: string | null): Skin {
  if (id && (SKINS as Record<string, Skin>)[id]) return (SKINS as Record<string, Skin>)[id];
  return SKINS.anime;
}
