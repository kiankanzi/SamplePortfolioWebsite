import localFont from "next/font/local";

// Self-hosted variable fonts (SIL OFL, licences in styles/fonts). Bundled with the app, so
// builds need no network access to a font service.
// Newsreader, in its large display cut, sets headlines and names; Hanken Grotesk sets
// everything that is read or pressed.
// The Newsreader file is cut down to weights 300 to 450, Latin letters and one set of kerning
// for all weights, because every page waits for it.
export const newsreader = localFont({
  src: [{ path: "../styles/fonts/NewsreaderDisplay-Variable.woff2", style: "normal", weight: "300 450" }],
  variable: "--font-newsreader",
  display: "swap",
  // "Display Standin" and "Text Standin" are system fonts resized to match (styles/globals.css),
  // so nothing moves when the real font arrives.
  adjustFontFallback: false,
  fallback: ["Display Standin", "Georgia", "Times New Roman", "serif"],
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
