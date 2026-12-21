/*
  The look of a procedurally built watch. Every product stores one of these objects in
  Product.appearance; the 3D viewer, the exploded view and the product renders all read it.
  normalizeAppearance() fills gaps with defaults and drops values the builder doesn't know,
  so a hand-edited record in the admin can never break the viewer.
*/

export const SHAPES = ["round", "octagon", "cushion", "rectangle", "tonneau"];

export const CASE_METALS = {
  steel: { label: "Stainless steel", color: "#c9ccd1", roughness: 0.22, metalness: 1 },
  yellowGold: { label: "18k yellow gold", color: "#d9b26a", roughness: 0.2, metalness: 1 },
  roseGold: { label: "18k rose gold", color: "#d79a7f", roughness: 0.22, metalness: 1 },
  whiteGold: { label: "18k white gold", color: "#d8d8d4", roughness: 0.18, metalness: 1 },
  platinum: { label: "Platinum 950", color: "#d4d6d8", roughness: 0.16, metalness: 1 },
  titanium: { label: "Grade 5 titanium", color: "#9a9da1", roughness: 0.38, metalness: 1 },
  bronze: { label: "Bronze", color: "#a8794b", roughness: 0.42, metalness: 1 },
  blackCeramic: { label: "Black ceramic", color: "#121314", roughness: 0.18, metalness: 0 },
  whiteCeramic: { label: "White ceramic", color: "#e9e7e2", roughness: 0.2, metalness: 0 },
  carbon: { label: "Carbon composite", color: "#1b1c1e", roughness: 0.5, metalness: 0.2 },
  twoToneYellow: { label: "Steel and yellow gold", color: "#c9ccd1", accent: "#d9b26a", roughness: 0.22, metalness: 1 },
  twoToneRose: { label: "Steel and rose gold", color: "#c9ccd1", accent: "#d79a7f", roughness: 0.22, metalness: 1 },
};

export const BEZELS = ["smooth", "fluted", "diver", "tachymeter", "gmt", "screwed", "none"];
export const DIAL_FINISHES = ["sunburst", "matte", "guilloche", "tapisserie", "lacquer", "openworked", "enamel"];
export const INDICES = ["baton", "roman", "arabic", "dot", "applied"];
export const HANDS = ["dauphine", "mercedes", "sword", "baton", "leaf"];
export const STRAPS = ["oyster", "jubilee", "leather", "rubber", "integrated", "fabric"];

export const DEFAULT_APPEARANCE = {
  shape: "round",
  case: "steel",
  bezel: "smooth",
  bezelColor: "#15181d",
  bezelColor2: null,
  dial: "#1d2733",
  dialFinish: "sunburst",
  indices: "baton",
  hands: "baton",
  handColor: "#e9e6de",
  accent: "#e9e6de",
  subdials: 0,
  date: false,
  strap: "oyster",
  strapColor: "#1a1a1a",
  crownGuards: false,
};

const HEX = /^#[0-9a-f]{6}$/i;
const pick = (v, list, d) => (list.includes(v) ? v : d);
const hex = (v, d) => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : d);

export function normalizeAppearance(input) {
  const a = input && typeof input === "object" ? input : {};
  const d = DEFAULT_APPEARANCE;
  return {
    shape: pick(a.shape, SHAPES, d.shape),
    case: a.case in CASE_METALS ? a.case : d.case,
    bezel: pick(a.bezel, BEZELS, d.bezel),
    bezelColor: hex(a.bezelColor, d.bezelColor),
    bezelColor2: hex(a.bezelColor2, null),
    dial: hex(a.dial, d.dial),
    dialFinish: pick(a.dialFinish, DIAL_FINISHES, d.dialFinish),
    indices: pick(a.indices, INDICES, d.indices),
    hands: pick(a.hands, HANDS, d.hands),
    handColor: hex(a.handColor, d.handColor),
    accent: hex(a.accent, hex(a.handColor, d.accent)),
    subdials: [0, 2, 3].includes(a.subdials) ? a.subdials : 0,
    date: Boolean(a.date),
    strap: pick(a.strap, STRAPS, d.strap),
    strapColor: hex(a.strapColor, d.strapColor),
    crownGuards: Boolean(a.crownGuards),
  };
}
