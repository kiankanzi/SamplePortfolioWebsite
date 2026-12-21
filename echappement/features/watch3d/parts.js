/*
  The eleven components of the procedural watch, in assembly order from the front.
  `explode` is where each part travels in exploded view (watch units: 1 = 10 mm; the dial
  faces +Z, 12 o'clock is +Y). `delay` staggers the motion so the stack opens front to back.
*/
export const PARTS = [
  {
    key: "crystal",
    name: "Crystal",
    short: "Domed sapphire",
    explode: [0, 0.35, 3.0],
    delay: 0,
    material: "Synthetic sapphire, anti-reflective coating on the inner face",
    description:
      "A disc of synthetic sapphire, second only to diamond in hardness, so it shrugs off everyday scratches. The slight dome and the anti-reflective coating keep the dial legible from almost any angle.",
  },
  {
    key: "bezel",
    name: "Bezel",
    short: "Ring that frames the crystal",
    explode: [0, 0.25, 2.2],
    delay: 0.05,
    material: "Metal or ceramic, depending on reference",
    description:
      "The ring that holds the crystal in place and frames the dial. On a diver's watch it rotates one way only, so an accidental knock can only ever shorten the dive time it shows, never extend it.",
  },
  {
    key: "hands",
    name: "Hands",
    short: "Hours, minutes, seconds",
    explode: [0, 0.18, 1.55],
    delay: 0.1,
    material: "Polished, heat-treated or lume-filled metal",
    description:
      "Pressed onto concentric pinions driven by the motion works beneath the dial. The seconds hand of a mechanical watch sweeps in small steps, several per second, set by the beat of the balance.",
  },
  {
    key: "dial",
    name: "Dial",
    short: "The face of the watch",
    explode: [0, 0.1, 0.95],
    delay: 0.15,
    material: "Brass base with galvanic, lacquer or enamel finish",
    description:
      "Usually a thin brass plate finished by hand or machine: sunburst brushing, guilloché, lacquer or enamel. Applied indices are riveted through it; printed markings are pad-printed in many separate passes.",
  },
  {
    key: "case",
    name: "Case",
    short: "Middle case and lugs",
    explode: [0, 0, 0],
    delay: 0.2,
    material: "Steel, gold, platinum, titanium or ceramic",
    description:
      "The middle case is the watch's structure: it carries the lugs that hold the strap, seals the movement against water and dust, and alternates brushed and polished surfaces to catch the light.",
  },
  {
    key: "crown",
    name: "Crown",
    short: "Winding and setting",
    explode: [1.6, 0, 0],
    delay: 0.2,
    material: "Case metal, sealed with gaskets",
    description:
      "Turned to wind the mainspring and pulled out to set the time. On water-resistant watches it screws down against the case tube, compressing gaskets that keep water out.",
  },
  {
    key: "movement",
    name: "Movement",
    short: "Plate, bridges and rotor",
    explode: [0, -0.15, -1.0],
    delay: 0.25,
    material: "Rhodium-plated brass, Côtes de Genève finish",
    description:
      "The engine of the watch. A main plate and bridges hold every wheel between jewelled bearings. In an automatic, the rotor on the back swings with the wrist and winds the mainspring.",
  },
  {
    key: "gearTrain",
    name: "Gear train",
    short: "Barrel to escape wheel",
    explode: [0, -0.3, -1.85],
    delay: 0.3,
    material: "Gilded brass wheels, steel pinions",
    description:
      "The mainspring's energy flows from the barrel through the centre, third and fourth wheels to the escape wheel. Each step multiplies speed so that a spring wound once a day can drive the seconds hand.",
  },
  {
    key: "balance",
    name: "Balance wheel",
    short: "The regulating organ",
    explode: [0.9, -0.45, -2.6],
    delay: 0.35,
    material: "Glucydur alloy rim, hairspring of Nivarox or silicon",
    description:
      "The balance swings back and forth on its hairspring, typically four times a second. The escapement releases the gear train one tooth per swing, dividing time into equal parts. This is the échappement.",
  },
  {
    key: "caseBack",
    name: "Case back",
    short: "Sealed sapphire display",
    explode: [0, -0.55, -3.3],
    delay: 0.4,
    material: "Case metal with a sapphire window",
    description:
      "Closes the case from behind, screwed or fitted with screws and a gasket. A sapphire window lets the owner watch the balance beat and the rotor turn.",
  },
  {
    key: "strap",
    name: "Bracelet or strap",
    short: "Links or leather",
    explode: [0, 0, 0],
    strapSpread: 1.3,
    delay: 0.2,
    material: "Solid links, leather, rubber or textile",
    description:
      "Attached to the lugs by spring bars. Solid-link bracelets alternate brushed and polished surfaces and close with a folding clasp; straps trade weight for comfort.",
  },
];

export const PART_KEYS = PARTS.map((p) => p.key);
export const PART_BY_KEY = Object.fromEntries(PARTS.map((p) => [p.key, p]));
