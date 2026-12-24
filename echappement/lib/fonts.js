import localFont from "next/font/local";

// Self-hosted variable fonts (SIL OFL, licences in styles/fonts). Bundled with the app, so
// builds need no network access to a font service.
// Jost (a clean geometric sans) sets headlines, navigation and prices; Hanken Grotesk sets
// running text. Both are sans-serifs, chosen for legibility at every size.
export const jost = localFont({
  src: [{ path: "../styles/fonts/Jost-Variable.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-jost",
  display: "swap",
  // "Display Standin" and "Text Standin" are system fonts resized to match (styles/globals.css),
  // so nothing moves when the real font arrives.
  adjustFontFallback: false,
  fallback: ["Display Standin", "Futura", "Century Gothic", "Helvetica Neue", "Arial", "sans-serif"],
});

export const hanken = localFont({
  src: [{ path: "../styles/fonts/HankenGrotesk-Variable.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-hanken",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Text Standin", "Helvetica Neue", "Arial", "sans-serif"],
});

// Not used by the interface. The 3D dials paint their numerals in Bodoni (see
// features/watch3d/textures.js), as do the catalogue renders, so the face stays the same
// everywhere. Not preloaded: the dial code loads it when a watch is built.
export const bodoni = localFont({
  src: [{ path: "../styles/fonts/BodoniModa-Variable.woff2", style: "normal", weight: "400 900" }],
  variable: "--font-bodoni",
  display: "swap",
  preload: false,
  // No names with numbers here ("Bodoni 72"): next/font leaves them unquoted, which voids the whole stack.
  fallback: ["Didot", "Times New Roman", "serif"],
});
