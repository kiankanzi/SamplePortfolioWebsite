// Camera positions for the viewer. Kept free of three.js so UI code can import it cheaply.
export const CAMERA_PRESETS = {
  front: { position: [0, 0, 17], label: "Front", short: "Front" },
  three: { position: [8.6, 4.4, 14], label: "Three-quarter", short: "¾" },
  side: { position: [17, 0.6, 2.6], label: "Profile", short: "Side" },
  back: { position: [-1.6, 1, -17], label: "Case back", short: "Back" },
  strap: { position: [7, -9.5, 13.5], label: "Strap", short: "Strap" },
};
