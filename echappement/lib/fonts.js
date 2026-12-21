import localFont from "next/font/local";

// Self-hosted variable fonts (SIL OFL, licences in styles/fonts). Bundled with the app, so
// builds need no network access to a font service.
export const bodoni = localFont({
  src: [
    { path: "../styles/fonts/BodoniModa-Variable.woff2", style: "normal", weight: "400 900" },
    { path: "../styles/fonts/BodoniModa-Italic-Variable.woff2", style: "italic", weight: "400 900" },
  ],
  variable: "--font-bodoni",
  display: "swap",
  // No names with numbers here ("Bodoni 72"): next/font leaves them unquoted, which voids the whole stack.
  fallback: ["Didot", "Times New Roman", "serif"],
});

export const hanken = localFont({
  src: [{ path: "../styles/fonts/HankenGrotesk-Variable.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-hanken",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});
