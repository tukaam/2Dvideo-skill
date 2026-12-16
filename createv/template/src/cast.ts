/**
 * cast.ts — per-video cast looks.
 *
 * Aryan and Meera are recurring *roles*, not frozen designs. Every video gets
 * its own generated `src/castConfig.ts` (written by createv from --cast-aryan /
 * --cast-meera / --cast / --cast-file, defaults below). The rigs read `CAST`
 * from there, so any field can change from video to video while the motion
 * system, lip sync and gestures stay the same.
 *
 * This file defines the shape of a look, the default look, and the colour
 * helpers the rigs use to derive outlines and gradients.
 */

export type HairStyle = "messy" | "short" | "spiky" | "slick" | "bun" | "wavy" | "long" | "bob" | "ponytail";
export type GlassesKind = "none" | "round" | "square";
export type AccessoryKind = "none" | "hairclip" | "bow" | "headband" | "cap" | "headphones" | "scarf" | "earrings";
export type PropKind = "none" | "chai" | "coffee" | "phone" | "book";
export type OutfitKind = "jacket" | "hoodie" | "shirt" | "kurta" | "tee" | "cardigan" | "sweater" | "kurti";

export interface CastLook {
  name: string;
  age: string;
  skin: string;
  skinShade: string;
  hair: string;
  hairLight: string;
  hairDark: string;
  hairStyle: HairStyle;
  eye: string;
  glasses: GlassesKind;
  glassesColor: string;
  outfit: OutfitKind;
  outfitPrimary: string;
  outfitLight: string;
  outfitDark: string;
  outfitLine: string;
  inner: string;
  pants: string;
  shoes: string;
  accessory: AccessoryKind;
  accessoryColor: string;
  prop: PropKind;
  propColor: string;
}

export interface CastConfig {
  aryan: CastLook;
  meera: CastLook;
}

/** The house defaults: used when no cast flags or cast.json are supplied. */
export const DEFAULT_CAST: CastConfig = {
  aryan: {
    name: "Aryan",
    age: "22",
    skin: "#f3c9a6",
    skinShade: "#e0a97e",
    hair: "#23232c",
    hairLight: "#6b5236",
    hairDark: "#141419",
    hairStyle: "messy",
    eye: "#2b2b33",
    glasses: "round",
    glassesColor: "#cfd6dd",
    outfit: "jacket",
    outfitPrimary: "#8fbf8f",
    outfitLight: "#8fbf8f",
    outfitDark: "#4f7d52",
    outfitLine: "#33512f",
    inner: "#1b1b22",
    pants: "#2b2b33",
    shoes: "#15151b",
    accessory: "none",
    accessoryColor: "#ffd27a",
    prop: "chai",
    propColor: "#fffdf7",
  },
  meera: {
    name: "Meera",
    age: "21",
    skin: "#f7d3b8",
    skinShade: "#e6b492",
    hair: "#2b2320",
    hairLight: "#453a33",
    hairDark: "#181310",
    hairStyle: "wavy",
    eye: "#8a5a3b",
    glasses: "none",
    glassesColor: "#cfd6dd",
    outfit: "cardigan",
    outfitPrimary: "#efe6ff",
    outfitLight: "#efe6ff",
    outfitDark: "#c9b8e8",
    outfitLine: "#a992d4",
    inner: "#ffffff",
    pants: "#5b4b72",
    shoes: "#3a2f4a",
    accessory: "hairclip",
    accessoryColor: "#ffe08a",
    prop: "none",
    propColor: "#fffdf7",
  },
};

/* ------------------------------------------------------------ colour math */
function hexToRgb(hex: string): [number, number, number] {
  const h = (hex || "#000000").replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Mix colour a toward colour b by t (0..1). */
export function mixColor(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

export const lighten = (c: string, t: number) => mixColor(c, "#ffffff", t);
export const darken = (c: string, t: number) => mixColor(c, "#000000", t);

/** Perceived lightness 0..1 — used to pick readable eyebrow / iris lines. */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
