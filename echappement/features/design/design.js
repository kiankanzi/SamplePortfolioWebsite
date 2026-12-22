import { CASE_METALS, normalizeAppearance } from "../watch3d/appearance.js";

/*
  A design is a plain object of option indexes, small enough to live in a link. This file holds
  the options, turns a design into the appearance the 3D watch understands, and back into words.
  No React and no three.js, so the page, the share link and the matcher can all use it.

  Order matters: links store positions, so new options go at the end of a list.
*/
const c = (label, hex, hex2) => ({ label, hex, hex2 });

export const OPTIONS = {
  shape: [
    { label: "Round", value: "round", width: 1 },
    { label: "Octagonal", value: "octagon", width: 1.03 },
    { label: "Cushion", value: "cushion", width: 1.015 },
    { label: "Rectangular", value: "rectangle", width: 0.8 },
    { label: "Barrel", value: "tonneau", width: 1 },
  ],
  size: [36, 38, 40, 42, 44].map((mm) => ({ label: `${mm} mm`, value: mm })),
  metal: Object.entries(CASE_METALS).map(([value, m]) => ({ label: m.label, value, hex: m.color, hex2: m.accent })),
  bezel: [
    { label: "Polished", value: "smooth" },
    { label: "Fluted", value: "fluted" },
    { label: "Dive scale", value: "diver" },
    { label: "Tachymeter", value: "tachymeter" },
    { label: "24-hour", value: "gmt" },
    { label: "Screwed", value: "screwed" },
    { label: "Slim", value: "none" },
  ],
  insert: [c("Black", "#0f1012"), c("Navy", "#14264a"), c("Green", "#123c2c"), c("Burgundy", "#4f1620"), c("Grey", "#5b5e63"), c("Silver", "#cfd2d6"), c("Blue and red", "#15306b", "#8e1a26"), c("Black and blue", "#101114", "#173a7a"), c("Brown and gold", "#3b2418", "#9b7440")],
  dial: [
    c("Black", "#0f1012"), c("Slate", "#2f343b"), c("Silver", "#c9ccce"), c("Ivory", "#e9e2d0"), c("White", "#f0efea"), c("Midnight blue", "#14213d"), c("Royal blue", "#1f4690"),
    c("Ice blue", "#a9c7d6"), c("Forest green", "#17402f"), c("Olive", "#4c5132"), c("Burgundy", "#4d1420"), c("Salmon", "#d59a7e"), c("Champagne", "#cdb27c"), c("Chocolate", "#3a251b"), c("Turquoise", "#7fd0cb"), c("Aubergine", "#33203c"),
  ],
  finish: [
    { label: "Sunburst", value: "sunburst" },
    { label: "Matte", value: "matte" },
    { label: "Lacquer", value: "lacquer" },
    { label: "Enamel", value: "enamel" },
    { label: "Guilloché", value: "guilloche" },
    { label: "Checkerboard", value: "tapisserie" },
    { label: "Openworked", value: "openworked" },
  ],
  indices: [
    { label: "Batons", value: "baton" },
    { label: "Roman", value: "roman" },
    { label: "Arabic", value: "arabic" },
    { label: "Dots", value: "dot" },
    { label: "Applied", value: "applied" },
  ],
  hands: [
    { label: "Dauphine", value: "dauphine" },
    { label: "Baton", value: "baton" },
    { label: "Leaf", value: "leaf" },
    { label: "Sword", value: "sword" },
    { label: "Sport", value: "mercedes" },
  ],
  handTone: [c("Steel", "#e4e4e0"), c("Yellow gold", "#d9b26a"), c("Rose gold", "#d79a7f"), c("Black", "#17181a"), c("Blued steel", "#27408f"), c("White", "#f4f3ee")],
  accent: [c("As the hands", null), c("Red", "#c8202a"), c("Orange", "#e0692a"), c("Yellow", "#e3b93a"), c("Blue", "#2f6fd0"), c("Gold", "#d9b26a")],
  subdials: [
    { label: "None", value: 0 },
    { label: "Two", value: 2 },
    { label: "Three", value: 3 },
  ],
  date: [
    { label: "No date", value: false },
    { label: "Date", value: true },
  ],
  strap: [
    { label: "Three-link bracelet", value: "oyster", metal: true },
    { label: "Five-link bracelet", value: "jubilee", metal: true },
    { label: "Integrated bracelet", value: "integrated", metal: true },
    { label: "Leather", value: "leather" },
    { label: "Rubber", value: "rubber" },
    { label: "Fabric", value: "fabric" },
  ],
  strapTone: [c("Black", "#141414"), c("Dark brown", "#33211a"), c("Cognac", "#8a4f2a"), c("Tan", "#b58a5c"), c("Navy", "#17233f"), c("Grey", "#5a5c60"), c("Green", "#24402f"), c("Burgundy", "#4a1820"), c("White", "#e6e4de"), c("Orange", "#c9581f")],
};

const KEYS = Object.keys(OPTIONS);
export const optionOf = (d, key) => OPTIONS[key][d[key]];
const indexOf = (key, value) => Math.max(0, OPTIONS[key].findIndex((o) => (o.value ?? o.label) === value));
const make = (words) => Object.fromEntries(KEYS.map((k) => [k, words[k] === undefined ? 0 : indexOf(k, words[k])]));

// Pictures of these are rendered by scripts/render-products.mjs --designs.
export const startSrc = (key) => `/editorial/designs/${key}.webp`;
export const STARTS = [
  { key: "diver", name: "The diver", note: "Built to be read in the dark", design: make({ shape: "round", size: 42, metal: "steel", bezel: "diver", insert: "Navy", dial: "Midnight blue", finish: "sunburst", indices: "dot", hands: "mercedes", handTone: "White", accent: "Orange", strap: "oyster", date: true }) },
  { key: "evening", name: "The evening watch", note: "Thin, quiet, gold", design: make({ shape: "round", size: 38, metal: "yellowGold", bezel: "none", dial: "Ivory", finish: "enamel", indices: "roman", hands: "leaf", handTone: "Blued steel", strap: "leather", strapTone: "Dark brown" }) },
  { key: "traveller", name: "The traveller", note: "Home and away on one dial", design: make({ shape: "round", size: 40, metal: "twoToneRose", bezel: "gmt", insert: "Brown and gold", dial: "Black", finish: "lacquer", indices: "dot", hands: "mercedes", handTone: "Rose gold", strap: "jubilee", date: true }) },
  { key: "stopwatch", name: "The stopwatch", note: "Three counters and a scale for speed", design: make({ shape: "round", size: 42, metal: "titanium", bezel: "tachymeter", insert: "Black", dial: "Salmon", finish: "sunburst", indices: "baton", hands: "baton", handTone: "Black", accent: "Black", subdials: 3, strap: "leather", strapTone: "Black" }) },
  { key: "sculpture", name: "The sculpture", note: "Case and bracelet as one piece", design: make({ shape: "octagon", size: 40, metal: "steel", dial: "Forest green", finish: "tapisserie", indices: "applied", hands: "baton", handTone: "Steel", strap: "integrated", date: true }) },
  { key: "rectangle", name: "The rectangle", note: "Nineteen-twenties proportions", design: make({ shape: "rectangle", size: 38, metal: "platinum", dial: "Silver", finish: "guilloche", indices: "roman", hands: "leaf", handTone: "Blued steel", strap: "leather", strapTone: "Navy" }) },
];

export const hasBezel = (d) => optionOf(d, "shape").value === "round";
export const hasInsert = (d) => hasBezel(d) && ["diver", "tachymeter", "gmt"].includes(optionOf(d, "bezel").value);
export const hasStrapTone = (d) => !optionOf(d, "strap").metal;
export const widthMm = (d) => Math.round(optionOf(d, "size").value * optionOf(d, "shape").width);

export function toAppearance(d) {
  const v = (k) => optionOf(d, k);
  const insert = v("insert");
  const hand = v("handTone").hex;
  const strap = v("strap").value;
  return normalizeAppearance({
    shape: v("shape").value,
    case: v("metal").value,
    bezel: hasBezel(d) ? v("bezel").value : "smooth",
    bezelColor: insert.hex,
    bezelColor2: insert.hex2 ?? (v("bezel").value === "gmt" ? insert.hex : null),
    dial: v("dial").hex,
    dialFinish: v("finish").value,
    indices: v("indices").value,
    hands: v("hands").value,
    handColor: hand,
    accent: v("accent").hex ?? hand,
    subdials: v("subdials").value,
    date: v("date").value,
    strap,
    strapColor: v("strapTone").hex,
    crownGuards: hasBezel(d) && ["diver", "gmt"].includes(v("bezel").value),
  });
}

/* ---------------------------------------------------------------- Links */

// "1" is the version, then one base-36 digit per option.
export const encode = (d) => `1${KEYS.map((k) => d[k].toString(36)).join("")}`;

export function decode(code) {
  if (typeof code !== "string" || code.length !== KEYS.length + 1 || code[0] !== "1") return null;
  const d = {};
  for (const [i, k] of KEYS.entries()) {
    const n = parseInt(code[i + 1], 36);
    if (!(n >= 0 && n < OPTIONS[k].length)) return null;
    d[k] = n;
  }
  return d;
}

/* ---------------------------------------------------------------- Words */

const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

export function describe(d) {
  const l = (k) => optionOf(d, k).label;
  const rows = [["Case", `${l("shape")}, ${widthMm(d)} mm, ${lower(l("metal"))}`]];
  if (hasBezel(d)) rows.push(["Bezel", hasInsert(d) ? `${l("bezel")}, ${lower(l("insert"))}` : l("bezel")]);
  rows.push(["Dial", `${l("dial")}, ${lower(l("finish"))}${optionOf(d, "subdials").value ? `, ${lower(l("subdials"))} counters` : ""}${optionOf(d, "date").value ? ", date" : ""}`]);
  rows.push(["Markers", l("indices")]);
  rows.push(["Hands", `${l("hands")}, ${lower(l("handTone"))}${d.accent ? `, ${lower(l("accent"))} seconds` : ""}`]);
  rows.push(["Strap", hasStrapTone(d) ? `${l("strap")}, ${lower(l("strapTone"))}` : l("strap")]);
  return rows;
}

/* ---------------------------------------------------------------- Chance */

/*
  Not every combination of random parts is a good watch, so chance works inside a few recipes:
  each lists what goes together, and one value is drawn from every list.
*/
const RECIPES = [
  { shape: ["round"], size: [40, 42, 44], metal: ["steel", "titanium", "bronze", "blackCeramic"], bezel: ["diver"], insert: ["Black", "Navy", "Green", "Burgundy"], dial: ["Black", "Slate", "Midnight blue", "Forest green", "Olive"], finish: ["sunburst", "matte", "lacquer"], indices: ["dot", "applied"], hands: ["mercedes", "sword"], handTone: ["White"], accent: ["As the hands", "Orange", "Red", "Yellow"], strap: ["oyster", "rubber", "fabric"], strapTone: ["Black", "Navy", "Green"], date: [true, false] },
  { shape: ["round"], size: [36, 38], metal: ["yellowGold", "roseGold", "platinum", "steel"], bezel: ["none", "smooth"], dial: ["Ivory", "Silver", "Salmon", "Champagne", "Midnight blue", "Burgundy", "Aubergine"], finish: ["enamel", "guilloche", "sunburst"], indices: ["roman", "baton", "applied"], hands: ["leaf", "dauphine"], handTone: ["Yellow gold", "Steel"], strap: ["leather"], strapTone: ["Black", "Dark brown", "Cognac", "Navy", "Burgundy"] },
  { shape: ["octagon"], size: [38, 40, 42], metal: ["steel", "roseGold", "titanium", "whiteCeramic", "twoToneYellow"], dial: ["Royal blue", "Slate", "Forest green", "Silver", "Ice blue", "Turquoise"], finish: ["tapisserie", "guilloche", "sunburst"], indices: ["applied", "baton"], hands: ["baton"], handTone: ["Steel", "White"], strap: ["integrated", "rubber"], strapTone: ["Black", "White", "Navy"], date: [true, false] },
  { shape: ["round"], size: [40, 42], metal: ["steel", "titanium", "roseGold", "blackCeramic"], bezel: ["tachymeter"], insert: ["Black", "Silver", "Navy"], dial: ["Black", "Ivory", "Salmon", "Silver", "Midnight blue"], finish: ["sunburst", "matte"], indices: ["baton", "applied"], hands: ["baton", "sword"], handTone: ["Steel", "White"], accent: ["Red", "Orange", "As the hands", "Gold"], subdials: [2, 3], strap: ["oyster", "leather", "fabric"], strapTone: ["Black", "Tan", "Grey"] },
  { shape: ["rectangle", "tonneau", "cushion"], size: [36, 38, 40], metal: ["yellowGold", "platinum", "roseGold", "steel"], dial: ["Ivory", "Silver", "Black", "Burgundy", "Forest green"], finish: ["guilloche", "lacquer", "enamel"], indices: ["roman", "arabic", "baton"], hands: ["leaf", "dauphine"], handTone: ["Yellow gold", "Steel", "Blued steel"], strap: ["leather"], strapTone: ["Black", "Dark brown", "Cognac", "Green"] },
  { shape: ["round"], size: [40], metal: ["steel", "twoToneRose", "twoToneYellow", "whiteGold"], bezel: ["gmt"], insert: ["Blue and red", "Black and blue", "Brown and gold"], dial: ["Black", "Midnight blue"], finish: ["lacquer", "matte"], indices: ["dot"], hands: ["mercedes"], handTone: ["White"], accent: ["As the hands"], strap: ["jubilee", "oyster"], date: [true] },
];
const LIGHT = ["Silver", "Ivory", "White", "Ice blue", "Salmon", "Champagne", "Turquoise"];

export function surprise(random = Math.random) {
  const draw = (list) => list[Math.floor(random() * list.length)];
  const words = Object.fromEntries(Object.entries(draw(RECIPES)).map(([k, list]) => [k, draw(list)]));
  // Pale hands vanish on a pale dial.
  if (LIGHT.includes(words.dial) && ["Steel", "White"].includes(words.handTone)) words.handTone = draw(["Black", "Blued steel"]);
  return make(words);
}

/* ---------------------------------------------------------------- Closest watches */

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const apart = (a, b) => {
  const [p, q] = [rgb(a), rgb(b)];
  return Math.min(1, Math.hypot((p[0] - q[0]) * 0.9, (p[1] - q[1]) * 1.2, (p[2] - q[2]) * 0.8) / 300);
};
const family = (s) => (["oyster", "jubilee"].includes(s) ? "bracelet" : s);

// How far a catalogue watch is from a design. 0 is the same watch.
export function distance(d, look) {
  const a = toAppearance(d);
  const b = look.appearance;
  return (
    (a.shape === b.shape ? 0 : 5) +
    (a.shape === "round" && a.bezel !== b.bezel ? 2.4 : 0) +
    (a.subdials === b.subdials ? 0 : a.subdials && b.subdials ? 0.6 : 2.4) +
    (family(a.strap) === family(b.strap) ? 0 : 1.6) +
    apart(a.dial, b.dial) * 5 +
    apart(CASE_METALS[a.case].color, CASE_METALS[b.case].color) * 4 +
    (a.indices === b.indices ? 0 : 0.5) +
    (a.hands === b.hands ? 0 : 0.4) +
    Math.abs(widthMm(d) - look.sizeMm) * 0.12
  );
}
