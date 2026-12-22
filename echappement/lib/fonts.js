import localFont from "next/font/local";

// Self-hosted variable fonts (SIL OFL, licences in styles/fonts). Bundled with the app, so
// builds need no network access to a font service.
export const bodoni = localFont({
  // Upright only: every file listed here is preloaded on every page, and no heading is italic.
  src: [{ path: "../styles/fonts/BodoniModa-Variable.woff2", style: "normal", weight: "400 900" }],
  variable: "--font-bodoni",
  display: "swap",
  // No names with numbers here ("Bodoni 72"): next/font leaves them unquoted, which voids the whole stack.
  // "Display Standin" and "Text Standin" are system fonts resized to match (styles/globals.css),
  // so nothing moves when the real font arrives.
  adjustFontFallback: false,
  fallback: ["Display Standin", "Didot", "Times New Roman", "serif"],
});

export const hanken = localFont({
  src: [{ path: "../styles/fonts/HankenGrotesk-Variable.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-hanken",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Text Standin", "Helvetica Neue", "Arial", "sans-serif"],
});
