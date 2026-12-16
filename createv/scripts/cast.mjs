/**
 * cast.mjs — per-video cast looks for /createv.
 *
 * Aryan and Meera are recurring *roles*, not frozen designs. Every project gets
 * its own `src/castConfig.ts` (generated here) and every look field can be
 * changed per video:
 *
 *   node scripts/createv.mjs "<topic>" --cast-aryan "silver hair, red hoodie, square glasses"
 *   node scripts/createv.mjs "<topic>" --cast-meera "pink bob, green cardigan, holding a book"
 *   node scripts/createv.mjs "<topic>" --cast "Aryan: ...; Meera: ..."
 *   node scripts/createv.mjs "<topic>" --cast-file ./my-cast.json
 *
 * Natural language is parsed for the common vocabulary (colours, hair styles,
 * glasses, garments, accessories, props); for anything unusual the agent writes
 * `content/cast.json` (or passes --cast-file) with the same field names.
 *
 * The template's `src/cast.ts` mirrors these types for the renderer; the
 * generated castConfig.ts always contains a fully resolved look, so the two
 * copies cannot drift at render time.
 */

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

function expandHex(value) {
  const m = String(value || "").trim().match(HEX_RE);
  if (!m) return null;
  let h = m[1].toLowerCase();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return "#" + h;
}

function hexToRgb(hex) {
  const h = expandHex(hex) || "#000000";
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}

function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return "#" + c(r) + c(g) + c(b);
}

/** Mix colour a toward colour b by t (0..1). */
export function mixColor(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
export const lighten = (c, t) => mixColor(c, "#ffffff", t);
export const darken = (c, t) => mixColor(c, "#000000", t);

/* ------------------------------------------------------------------ schema */
export const HAIR_STYLES = {
  aryan: ["messy", "short", "spiky", "slick", "bun"],
  meera: ["wavy", "long", "bob", "bun", "ponytail"],
};
export const GLASSES = ["none", "round", "square"];
export const ACCESSORIES = ["none", "hairclip", "bow", "headband", "cap", "headphones", "scarf", "earrings"];
export const PROPS = ["none", "chai", "coffee", "phone", "book"];
/** Every outfit can be worn by either role; the renderer draws the silhouette. */
export const OUTFITS = ["jacket", "hoodie", "shirt", "kurta", "tee", "cardigan", "sweater", "kurti"];

export const DEFAULT_CAST = {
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

/* ---------------------------------------------------------- colour naming */
const COLOR_WORDS = [
  ["jet black", "#1c1c24"],
  ["jet-black", "#1c1c24"],
  ["black", "#1f1f27"],
  ["charcoal", "#33343d"],
  ["grey", "#9aa1ad"],
  ["gray", "#9aa1ad"],
  ["silver", "#cfd3da"],
  ["white", "#f3f1ea"],
  ["cream", "#fff1dc"],
  ["ivory", "#fff7e8"],
  ["beige", "#d6c6a8"],
  ["khaki", "#c3b091"],
  ["golden", "#e8c56a"],
  ["blonde", "#e8c56a"],
  ["gold", "#f0b429"],
  ["yellow", "#facc15"],
  ["orange", "#f59e0b"],
  ["peach", "#ffb48a"],
  ["coral", "#ff7f6e"],
  ["red", "#d43a3a"],
  ["crimson", "#c0262d"],
  ["maroon", "#7f1d1d"],
  ["pink", "#f472b6"],
  ["rose", "#fb7185"],
  ["magenta", "#e14fb1"],
  ["purple", "#a78bfa"],
  ["violet", "#8b5cf6"],
  ["lavender", "#c4b5fd"],
  ["blue", "#3b6fd4"],
  ["navy", "#1e3a8a"],
  ["sky", "#7dd3fc"],
  ["teal", "#14b8a6"],
  ["cyan", "#22d3ee"],
  ["turquoise", "#2dd4bf"],
  ["green", "#22a06b"],
  ["emerald", "#10b981"],
  ["mint", "#86efac"],
  ["sage", "#8fbf8f"],
  ["olive", "#6b7f3a"],
  ["brown", "#6b4226"],
  ["chestnut", "#7a4a2a"],
  ["auburn", "#8a4b2a"],
  ["chocolate", "#5a3825"],
  ["tan", "#d2a679"],
  ["denim", "#3b5b8c"],
];
const COLOR_KEYS = COLOR_WORDS.map(([k]) => k.replace(/[-]/g, "\\-")).sort((a, b) => b.length - a.length);
const COLOR_RE = new RegExp(`\\b(${COLOR_KEYS.join("|")})\\b`, "gi");

const NAMED_COLORS = [
  ["jet-black", "#1c1c24"], ["black", "#1f1f27"], ["charcoal", "#33343d"], ["grey", "#9aa1ad"],
  ["silver", "#cfd3da"], ["white", "#f5f1e8"], ["cream", "#fff1dc"], ["beige", "#d6c6a8"],
  ["blonde", "#e8c56a"], ["gold", "#f0b429"], ["yellow", "#facc15"], ["orange", "#f59e0b"],
  ["peach", "#ffb48a"], ["coral", "#ff7f6e"], ["red", "#d43a3a"], ["maroon", "#7f1d1d"],
  ["pink", "#f472b6"], ["purple", "#a78bfa"], ["lavender", "#c4b5fd"], ["navy", "#1e3a8a"],
  ["blue", "#3b6fd4"], ["sky-blue", "#7dd3fc"], ["teal", "#14b8a6"], ["cyan", "#22d3ee"],
  ["green", "#22a06b"], ["emerald", "#10b981"], ["mint", "#86efac"], ["sage", "#8fbf8f"],
  ["olive", "#6b7f3a"], ["brown", "#6b4226"], ["chestnut", "#7a4a2a"], ["auburn", "#8a4b2a"],
  ["tan", "#d2a679"], ["denim", "#3b5b8c"], ["pastel-yellow", "#ffe08a"],
];

/* Exact hexes that need a more faithful name than the nearest palette entry:
   the house cast looks and the shades derived from them. */
const FRIENDLY_NAMES = {
  "#8fbf8f": "sage-green",
  "#efe6ff": "cream-and-lavender",
  "#6b5236": "brown",
  "#453a33": "brown",
  "#23232c": "jet-black",
  "#2b2320": "dark-brown",
  "#141419": "jet-black",
  "#181310": "dark-brown",
  "#1b1b22": "jet-black",
  "#ffe08a": "pastel-yellow",
};

/** Human colour name closest to a hex value (for prompts + summaries). */
export function colorName(hex) {
  const c = hexToRgb(hex);
  const exact = "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  if (FRIENDLY_NAMES[exact]) return FRIENDLY_NAMES[exact];
  let best = "custom";
  let bestD = Infinity;
  for (const [name, h] of NAMED_COLORS) {
    const n = hexToRgb(h);
    const d = (c[0] - n[0]) ** 2 + (c[1] - n[1]) ** 2 + (c[2] - n[2]) ** 2;
    if (d < bestD) {
      bestD = d;
      best = name;
    }
  }
  return best;
}

/** Resolve a raw colour (hex / #rgb) to #rrggbb, or null. */
export function normalizeColor(value) {
  return expandHex(value);
}

function findColors(text) {
  const hits = [];
  COLOR_RE.lastIndex = 0;
  let m;
  while ((m = COLOR_RE.exec(text))) {
    const key = m[1].toLowerCase();
    const hit = COLOR_WORDS.find(([k]) => k === key);
    if (hit) hits.push({ key, hex: hit[1], index: m.index, end: m.index + m[0].length });
  }
  return hits;
}

/** Nearest colour mentioned before `idx` inside the same clause (within 26 chars). */
function colorBefore(clause, idx, colors = findColors(clause)) {
  let pick = null;
  for (const c of colors) {
    if (c.end <= idx && idx - c.end <= 28) pick = c;
  }
  return pick;
}

/* ------------------------------------------------------- description parser */
const SKIN_TONES = [
  [/\b(fair|pale|light)[\s-]*(skinned|skin|complexion)\b/, "#f8d9c0"],
  [/\b(wheatish|medium)[\s-]*(skinned|skin|complexion)\b/, "#e8b98f"],
  [/\b(tan|olive)[\s-]*(skinned|skin|complexion)\b/, "#d6a06e"],
  [/\b(dusky|brown)[\s-]*(skinned|skin|complexion)\b/, "#b97a4e"],
  [/\b(dark|deep)[\s-]*(skinned|skin|complexion)\b/, "#7a4a2e"],
];

const HAIR_STYLE_WORDS = [
  [/\bmessy\b/, "messy"],
  [/\bspiky\b|\bspiked\b/, "spiky"],
  [/\bslick(ed)?(-back)?\b|\bcombed\b/, "slick"],
  [/\b(short|crew|buzz)\b/, "short"],
  [/\b(bob|chin-length|chin length)\b/, "bob"],
  [/\b(wavy|curly|curls|shoulder-length|shoulder length)\b/, "wavy"],
  [/\b(long|waist-length|waist length)\b/, "long"],
  [/\b(ponytail|pony tail|pony-tail)\b/, "ponytail"],
  [/\b(bun|top-knot|top knot|tied up)\b/, "bun"],
];

const GARMENTS = [
  [/\bt-shirt\b|\btshirt\b|\btee\b/, "tee"],
  [/\bhoodie\b|\bhoody\b|\bsweatshirt\b/, "hoodie"],
  [/\bcardigan\b/, "cardigan"],
  [/\bsweater\b|\bpullover\b|\bjumper\b/, "sweater"],
  [/\bkurti\b/, "kurti"],
  [/\bkurta\b/, "kurta"],
  [/\bblazer\b|\bcoat\b|\bjacket\b/, "jacket"],
  [/\bshirt\b/, "shirt"],
];

const ACCESSORY_WORDS = [
  [/\b(hairclip|hair clip|clip)\b/, "hairclip"],
  [/\b(bow)\b/, "bow"],
  [/\b(headband|head band)\b/, "headband"],
  [/\b(cap|hat)\b/, "cap"],
  [/\b(headphones|headphone|earphones|cans)\b/, "headphones"],
  [/\b(scarf|stole|dupatta)\b/, "scarf"],
  [/\b(earrings|earring|jhumka|jhumkas)\b/, "earrings"],
];

const NEGATION_RE = /\b(no|without|none|not|skip|remove|drop)\b/;

function clauseList(text) {
  return String(text)
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .split(/[,;.]|\band\b|\bwith\b|\bover\b|\bwearing\b|\bin\b(?=\s+(?:a|an|the)?\s*\w)/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Parse a free-form look description into partial CastLook fields.
 * Returns { look, matched } where matched is the number of fields recognised.
 */
export function parseLookDescription(who, description) {
  const base = DEFAULT_CAST[who];
  const look = {};
  let matched = 0;
  const raw = String(description || "").trim();
  if (!raw) return { look, matched };
  const lower = raw.toLowerCase();

  /* age + name */
  const ageM = lower.match(/\b(\d{2})\s*(?:-?\s*(?:year|yr)s?|yo|y\/o)\b/);
  if (ageM) {
    look.age = ageM[1];
    matched++;
  }
  const nameM = raw.match(/\b(?:named|called)\s+([A-Za-z][A-Za-z'-]{1,17})/i);
  if (nameM) {
    look.name = nameM[1][0].toUpperCase() + nameM[1].slice(1).toLowerCase();
    matched++;
  }

  /* global hair negation / no cup / no glasses first: clauses handle these too */
  if (/\b(no|without)\s+(cup|chai|coffee|mug|prop)\b|\bempty[\s-]?handed\b/.test(lower)) {
    look.prop = "none";
    matched++;
  }
  if (/\b(no|without)\s+(glasses|specs|spectacles)\b/.test(lower)) {
    look.glasses = "none";
    matched++;
  }
  if (/\b(no|without)\s+(hairclip|hair clip|clip)\b/.test(lower)) {
    look.accessory = "none";
    matched++;
  }

  for (const clause of clauseList(raw)) {
    const colors = findColors(clause);
    const negated = NEGATION_RE.test(clause);

    /* ---- hair ----
       Trigger on a hair noun OR an unmistakable style word ("pink bob",
       "silver ponytail") so a colour + style clause styles the hair, not the
       outfit. Bare "short"/"long" still need a hair noun. */
    const hairM =
      clause.match(/\b(hair|haired|haircut|hairstyle|locks|mane|highlights?)\b/) ||
      clause.match(/\b(messy|spiky|spiked|slick(?:ed)?(?:-back)?|combed|bob|wavy|curly|curls|ponytail|pony[- ]tail|top[- ]knot|tied up|bun)\b/);
    if (hairM) {
      const hairIdx = hairM.index;
      for (const [re, style] of HAIR_STYLE_WORDS) {
        if (re.test(clause)) {
          const allowed = HAIR_STYLES[who];
          if (allowed.includes(style)) look.hairStyle = style;
          else if (style === "long" && who === "aryan") look.hairStyle = "messy";
          else if (style === "wavy" && who === "aryan") look.hairStyle = "messy";
          else if (style === "bob" && who === "aryan") look.hairStyle = "short";
          else if (style === "ponytail" && who === "aryan") look.hairStyle = "bun";
          matched++;
          break;
        }
      }
      if (/highlight|streak/.test(clause)) {
        const c = colors[colors.length - 1];
        if (c) {
          look.hairLight = c.hex;
          matched++;
        }
      } else {
        const c = colorBefore(clause, hairIdx, colors) || (clause.startsWith("hair") ? colors[0] : null);
        if (c) {
          look.hair = c.hex;
          matched++;
        }
      }
      continue;
    }

    /* ---- skin tone ---- */
    let skinHit = false;
    for (const [re, hex] of SKIN_TONES) {
      if (re.test(clause)) {
        look.skin = hex;
        matched++;
        skinHit = true;
        break;
      }
    }
    if (skinHit) continue;

    /* ---- glasses ---- */
    if (/\b(glasses|specs|spectacles|eyewear|chashma)\b/.test(clause)) {
      if (negated) look.glasses = "none";
      else if (/\b(square|rectangular|rect|bold|thick)\b/.test(clause)) look.glasses = "square";
      else look.glasses = "round";
      const c = colors[colors.length - 1];
      if (c) look.glassesColor = c.hex;
      matched++;
      continue;
    }

    /* ---- accessories ---- */
    let accHit = false;
    for (const [re, kind] of ACCESSORY_WORDS) {
      const m = clause.match(re);
      if (!m) continue;
      const before = clause.slice(0, m.index);
      if (/\b(no|without|none|remove|drop)\b/.test(before)) look.accessory = "none";
      else {
        look.accessory = kind;
        const c = colorBefore(clause, m.index, colors);
        if (c) look.accessoryColor = c.hex;
      }
      matched++;
      accHit = true;
      break;
    }
    if (accHit) continue;

    /* ---- prop ---- */
    let propHit = false;
    const noProp = /\b(no|without)\s+(cup|chai|coffee|mug|book|notebook|phone|smartphone|prop)\b/.test(clause);
    if (noProp) {
      look.prop = "none";
      matched++;
      propHit = true;
    } else {
      const propPatterns = [
        [/\b(coffee|latte|cappuccino|espresso|mug)\b/, "coffee"],
        [/\b(chai|tea|cup)\b/, "chai"],
        [/\b(phone|smartphone|mobile)\b/, "phone"],
        [/\b(book|notebook|diary|notepad|journal)\b/, "book"],
      ];
      for (const [re, kind] of propPatterns) {
        const m = clause.match(re);
        if (!m) continue;
        /* "shirt" etc. never reaches here because garments are their own clauses;
           "cup" inside "cup of chai" is fine. */
        look.prop = kind;
        const c = colorBefore(clause, m.index, colors);
        if (c) look.propColor = c.hex;
        matched++;
        propHit = true;
        break;
      }
    }
    if (propHit) continue;

    /* ---- outfit / inner / pants / shoes ---- */
    let garmentHit = false;
    for (const [re, garment] of GARMENTS) {
      const m = clause.match(re);
      if (!m) continue;
      look.outfit = garment;
      const c = colorBefore(clause, m.index, colors);
      if (c) look.outfitPrimary = c.hex;
      matched++;
      garmentHit = true;
      break;
    }
    if (garmentHit) continue;

    if (/\b(jeans|pants|trousers|chinos|slacks)\b/.test(clause)) {
      const m = clause.match(/\b(jeans|pants|trousers|chinos|slacks)\b/);
      const c = colorBefore(clause, m.index, colors) || colors[0];
      if (c) look.pants = c.hex;
      matched++;
      continue;
    }
    if (/\b(shoes|sneakers|boots|heels|sandals|loafers)\b/.test(clause)) {
      const m = clause.match(/\b(shoes|sneakers|boots|heels|sandals|loafers)\b/);
      const c = colorBefore(clause, m.index, colors) || colors[0];
      if (c) look.shoes = c.hex;
      matched++;
      continue;
    }
    if (/\b(top|inner|undershirt|tank)\b/.test(clause)) {
      const c = colors[colors.length - 1];
      if (c) {
        look.inner = c.hex;
        matched++;
      }
      continue;
    }

    /* bare colour + "hair" handled above; a lone colour falls back to outfit */
    if (colors.length && !negated) {
      /* e.g. --cast-aryan "red" → primary colour */
      look.outfitPrimary = colors[colors.length - 1].hex;
      matched++;
    }
  }

  /* Cross-clause conveniences: a bare style word with no hair noun but with a
     colour + role context ("silver messy") is ignored on purpose — we never
     guess a field without a noun in the same clause. */

  return { look, matched };
}

/* -------------------------------------------------------------- resolution */
/**
 * Merge partial overrides over the defaults and derive dependent shades.
 * Returns { cast, warnings }.
 */
export function resolveCast(overrides = {}) {
  const warnings = [];
  const src = overrides && typeof overrides === "object" ? overrides : {};
  const pick = (who, aliases) => {
    for (const k of aliases) {
      if (src[k] && typeof src[k] === "object") return src[k];
    }
    return {};
  };
  const input = {
    aryan: pick("aryan", ["aryan", "host"]),
    meera: pick("meera", ["meera", "cohost", "co-host"]),
  };

  const cast = {};
  for (const who of ["aryan", "meera"]) {
    const base = DEFAULT_CAST[who];
    const out = { ...base };
    const patch = input[who];
    const seen = {};

    /* aliases — accept the obvious synonyms an agent or hand-written JSON uses */
    if (patch.outfitSecondary !== undefined && patch.inner === undefined) patch.inner = patch.outfitSecondary;
    if (patch.outfitColor !== undefined && patch.outfitPrimary === undefined) patch.outfitPrimary = patch.outfitColor;
    if (patch.hairColor !== undefined && patch.hair === undefined) patch.hair = patch.hairColor;
    if (patch.skinColor !== undefined && patch.skin === undefined) patch.skin = patch.skinColor;
    if (patch.glassesKind !== undefined && patch.glasses === undefined) patch.glasses = patch.glassesKind;
    if (patch.glassesStyle !== undefined && patch.glasses === undefined) patch.glasses = patch.glassesStyle;
    if (patch.outfitKind !== undefined && patch.outfit === undefined) patch.outfit = patch.outfitKind;
    if (patch.outfitType !== undefined && patch.outfit === undefined) patch.outfit = patch.outfitType;
    if (patch.accessoryKind !== undefined && patch.accessory === undefined) patch.accessory = patch.accessoryKind;
    if (patch.accessoryType !== undefined && patch.accessory === undefined) patch.accessory = patch.accessoryType;
    if (patch.propKind !== undefined && patch.prop === undefined) patch.prop = patch.propKind;
    if (patch.propType !== undefined && patch.prop === undefined) patch.prop = patch.propType;
    for (const k of ["hairStyle", "glasses", "outfit", "accessory", "prop"]) {
      if (typeof patch[k] === "string") patch[k] = patch[k].trim().toLowerCase();
    }

    const colorKeys = [
      "skin", "skinShade", "hair", "hairLight", "hairDark", "eye", "glassesColor",
      "outfitPrimary", "outfitLight", "outfitDark", "outfitLine", "inner", "pants", "shoes",
      "accessoryColor", "propColor",
    ];
    for (const k of colorKeys) {
      if (patch[k] === undefined) continue;
      const c = normalizeColor(patch[k]);
      if (!c) {
        warnings.push(`${who}.${k}: "${patch[k]}" is not a #rgb/#rrggbb colour — default kept`);
        continue;
      }
      out[k] = c;
      seen[k] = true;
    }
    if (patch.name !== undefined && String(patch.name).trim()) out.name = String(patch.name).trim().slice(0, 24);
    if (patch.age !== undefined && String(patch.age).trim()) out.age = String(patch.age).trim().slice(0, 6);
    if (patch.hairStyle !== undefined) {
      if (HAIR_STYLES[who].includes(patch.hairStyle)) out.hairStyle = patch.hairStyle;
      else warnings.push(`${who}.hairStyle: "${patch.hairStyle}" is not one of ${HAIR_STYLES[who].join("|")} — default kept`);
    }
    if (patch.glasses !== undefined) {
      if (GLASSES.includes(patch.glasses)) out.glasses = patch.glasses;
      else warnings.push(`${who}.glasses: "${patch.glasses}" is not one of ${GLASSES.join("|")} — default kept`);
    }
    if (patch.outfit !== undefined) {
      if (OUTFITS.includes(patch.outfit)) out.outfit = patch.outfit;
      else warnings.push(`${who}.outfit: "${patch.outfit}" is not one of ${OUTFITS.join("|")} — default kept`);
    }
    if (patch.accessory !== undefined) {
      if (ACCESSORIES.includes(patch.accessory)) {
        out.accessory = patch.accessory;
        /* each accessory has a natural default colour so "wearing headphones"
           does not inherit the pastel-yellow hairclip colour */
        if (!seen.accessoryColor) {
          const natural = {
            hairclip: "#ffe08a",
            bow: "#ff8fa3",
            headband: "#ff8f6b",
            cap: "#3b6fd4",
            headphones: "#3a4254",
            scarf: "#d43a3a",
            earrings: "#f0b429",
          };
          if (natural[out.accessory]) out.accessoryColor = natural[out.accessory];
        }
      } else warnings.push(`${who}.accessory: "${patch.accessory}" is not one of ${ACCESSORIES.join("|")} — default kept`);
    }
    if (patch.prop !== undefined) {
      if (PROPS.includes(patch.prop)) out.prop = patch.prop;
      else warnings.push(`${who}.prop: "${patch.prop}" is not one of ${PROPS.join("|")} — default kept`);
    }

    /* derived shades — only when the base colour was explicitly set */
    if (seen.skin && !seen.skinShade) out.skinShade = darken(out.skin, 0.13);
    if (seen.hair) {
      if (!seen.hairLight) out.hairLight = lighten(out.hair, 0.34);
      if (!seen.hairDark) out.hairDark = darken(out.hair, 0.42);
    }
    if (seen.outfitPrimary) {
      if (!seen.outfitLight) out.outfitLight = lighten(out.outfitPrimary, 0.1);
      if (!seen.outfitDark) out.outfitDark = darken(out.outfitPrimary, 0.22);
      if (!seen.outfitLine) out.outfitLine = darken(out.outfitPrimary, 0.48);
    }
    cast[who] = out;
  }
  return { cast, warnings };
}

/* -------------------------------------------------------------- describing */
const HAIR_PHRASE = {
  messy: "messy",
  short: "short cropped",
  spiky: "spiky anime",
  slick: "slicked-back",
  bun: "hair tied in a top bun,",
  wavy: "shoulder-length wavy",
  long: "long",
  bob: "chin-length bob",
  ponytail: "side-ponytail",
};
const OUTFIT_PHRASE = {
  jacket: "oversized utility jacket",
  hoodie: "oversized hooded jacket",
  shirt: "button-up shirt",
  kurta: "knee-length kurta",
  tee: "crew-neck tee",
  cardigan: "oversized open cardigan",
  sweater: "oversized knit sweater",
  kurti: "long kurti",
};
const ACCESSORY_PHRASE = {
  hairclip: "hairclip",
  bow: "hair bow",
  headband: "headband",
  cap: "cap",
  headphones: "headphones",
  scarf: "scarf",
  earrings: "earrings",
};

/** One-sentence visual description for prompts (L2 CAST + summaries). */
export function describeLook(who, look, opts = {}) {
  const l = look || DEFAULT_CAST[who];
  const whoRole = who === "aryan" ? "anime guy" : "anime girl";
  /* skin is described by tone rather than hue: the nearest colour name to a
     skin hex is almost always "beige" or "cream", which reads oddly in a prompt */
  const skinRgb = hexToRgb(l.skin);
  const skinLum = (0.299 * skinRgb[0] + 0.587 * skinRgb[1] + 0.114 * skinRgb[2]) / 255;
  const skinWord = skinLum > 0.78 ? "fair" : skinLum > 0.68 ? "warm wheatish" : skinLum > 0.56 ? "tan" : skinLum > 0.42 ? "dusky" : "deep";
  const hairName = colorName(l.hair);
  const style = HAIR_PHRASE[l.hairStyle] || "";
  const bunPrefix = l.hairStyle === "bun" ? "hair tied in a top bun with " : "";
  const stylePart = l.hairStyle === "bun" ? `${bunPrefix}${hairName}` : `${style} ${hairName}`;
  /* Only mention highlights when the highlight colour actually reads as a
     second colour; a shaded variant of the same hair should not be described. */
  const highlight = colorName(l.hairLight);
  const hc = hexToRgb(l.hair);
  const hl = hexToRgb(l.hairLight);
  const highlightDist = Math.hypot(hc[0] - hl[0], hc[1] - hl[1], hc[2] - hl[2]);
  const hairPart = `${stylePart} hair${highlight !== hairName && highlightDist > 60 ? ` with soft ${highlight} highlights` : ""}`;
  const glassesPart =
    l.glasses === "none"
      ? "no glasses"
      : `thin ${l.glasses === "square" ? "square" : "round"} ${colorName(l.glassesColor)} glasses`;
  const outfitPart = `${colorName(l.outfitPrimary)} ${OUTFIT_PHRASE[l.outfit] || l.outfit} over a ${colorName(l.inner)} top`;
  const accPart =
    l.accessory && l.accessory !== "none"
      ? `, ${colorName(l.accessoryColor)} ${ACCESSORY_PHRASE[l.accessory] || l.accessory}`
      : "";
  const propPart =
    l.prop === "none"
      ? "empty-handed"
      : l.prop === "chai"
        ? `holding a warm ${colorName(l.propColor)} ceramic chai cup`
        : l.prop === "coffee"
          ? `holding a ${colorName(l.propColor)} coffee mug`
          : l.prop === "phone"
            ? `holding a smartphone`
            : `holding a notebook`;
  const head = opts.short
    ? `${l.name}: ${stylePart} hair, ${l.glasses === "none" ? "no glasses" : `${l.glasses} glasses`}, ${colorName(l.outfitPrimary)} ${l.outfit}${accPart}${l.prop !== "none" ? `, ${l.prop}` : ""}`
    : `${l.name}: ${l.age}-year-old ${whoRole}, ${skinWord} skin, ${hairPart}, ${glassesPart}, ${outfitPart}${accPart}, ${propPart}`;
  return opts.short ? head : head + ".";
}

export function castPromptLine(cast) {
  return `${describeLook("aryan", cast.aryan)} ${describeLook("meera", cast.meera)}`;
}

export function castSummary(cast) {
  return [describeLook("aryan", cast.aryan, { short: true }), describeLook("meera", cast.meera, { short: true })].join(" | ");
}

/* ---------------------------------------------------- generated castConfig.ts */
export function buildCastConfigTs(cast, topic = "") {
  const cleanTopic = String(topic).replace(/\n/g, " ").slice(0, 90);
  return `// AUTO-GENERATED by /createv for: ${cleanTopic}
// Per-video cast looks. Restyle with --cast-aryan / --cast-meera / --cast-file
// (or edit content/cast.json and re-run). The renderer reads CAST from here.
import type { CastConfig } from "./cast";

export const CAST: CastConfig = ${JSON.stringify(cast, null, 2)};
`;
}

/* ------------------------------------------------- combined "Aryan: ...; Meera: ..." */
/**
 * Split a combined description into per-character chunks.
 * Returns { aryan: [chunks], meera: [chunks], unassigned: [chunks] }.
 */
export function splitCombinedCast(text) {
  const s = String(text || "").trim();
  const re = /\b(aryan|meera|host|cohost|co-host)\b\s*(?:\([^)]*\))?\s*[:\-]\s*/gi;
  const marks = [];
  let m;
  while ((m = re.exec(s))) {
    const role = m[1].toLowerCase();
    marks.push({
      who: role === "aryan" || role === "host" ? "aryan" : "meera",
      start: m.index,
      bodyStart: m.index + m[0].length,
    });
  }
  if (!marks.length) return { aryan: [], meera: [], unassigned: [s] };
  const out = { aryan: [], meera: [], unassigned: [] };
  if (marks[0].start > 0) out.unassigned.push(s.slice(0, marks[0].start).trim());
  marks.forEach((mk, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].start : s.length;
    const body = s.slice(mk.bodyStart, end).replace(/^[\s;|]+|[\s;|]+$/g, "");
    if (body) out[mk.who].push(body);
  });
  return out;
}

/** Small helper used by help text / doctor. */
export function castHelp() {
  return [
    "Cast look (optional — every video can restyle the two hosts):",
    '  --cast-aryan "<text|json>"   describe the host look',
    '  --cast-meera "<text|json>"   describe the co-host look',
    '  --cast "Aryan: ...; Meera: ..."   restyle both in one flag',
    "  --cast-file <path>           JSON overrides ({ \"aryan\": {...}, \"meera\": {...} })",
    "  Words understood: colours, fair/tan/dusky skin, messy|short|spiky|slick|bun|wavy|long|bob|ponytail hair,",
    "  no|round|square glasses, jacket|hoodie|shirt|kurta|tee|cardigan|sweater|kurti, inner top, jeans,",
    "  hairclip|bow|headband|cap|headphones|scarf|earrings, chai|coffee|phone|book|no cup.",
    "  Full field list + examples: references/cast-bible.md",
  ].join("\n");
}
