import "@/styles/globals.css";
import "@/styles/motion.css";
import { newsreader, hanken, bodoni } from "@/lib/fonts";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Échappement — Haute horlogerie, chosen with care",
    template: "%s — Échappement",
  },
  description:
    "A curated boutique of fine mechanical watches from twelve maisons, with an interactive 3D anatomy of the watch. Demonstration store: prices are fictional.",
  applicationName: "Échappement",
  openGraph: { type: "website", siteName: "Échappement" },
  twitter: { card: "summary_large_image" },
};

export const viewport = {
  themeColor: "#f1eae0",
  colorScheme: "light",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${newsreader.variable} ${hanken.variable} ${bodoni.variable}`}>
      <body>{children}</body>
    </html>
  );
}
