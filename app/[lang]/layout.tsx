import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { JetBrains_Mono, Vazirmatn } from "next/font/google";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { ChatDock } from "@/components/chat/dock";
import { Festive } from "@/components/festive";
import { FxLayer } from "@/components/fx-layer";
import { I18nProvider } from "@/components/i18n";
import { PageTransition } from "@/components/page-transition";
import { RenderAhead } from "@/components/render-ahead";
import { RootSync } from "@/components/root-sync";
import { Preloader } from "@/components/preloader";
import { ScrollProgress } from "@/components/scroll-progress";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/smooth-scroll";
import { TechMarquee } from "@/components/tech-marquee";
import { ParticleWorld } from "@/components/world/particle-world";
import { getContent, isLocale, locales } from "@/lib/content";
import { alternatesFor } from "@/lib/i18n-server";
import { preloaderScript } from "@/lib/preloader-script";
import { headScript } from "@/lib/ready";
import "../globals.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

/* Absolute origin for canonical and language links (override with SITE_URL at build time). */
const siteUrl = process.env.SITE_URL ?? "https://ravand.dev";

/* Both languages are prerendered: Persian at the root (/), English under /en. No others. */
export async function generateStaticParams() {
  return locales.map((l) => ({ lang: l }));
}
export const dynamicParams = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = getContent(await lang());
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t.meta.title, template: `%s | ${t.site.name}` },
    description: t.site.description,
    alternates: await alternatesFor("/"),
    openGraph: {
      title: t.meta.title,
      description: t.site.description,
      siteName: t.site.name,
      locale: t.locale === "fa" ? "fa_IR" : "en_US",
      type: "website",
      images: [{ url: "/brand/ravand-og.png", width: 1200, height: 630, alt: t.site.name }],
    },
    twitter: { card: "summary_large_image", images: ["/brand/ravand-og.png"] },
  };
}

export const viewport: Viewport = {
  themeColor: "#05060a",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await lang();
  if (!isLocale(locale)) notFound();
  const t = getContent(locale);
  return (
    <html lang={locale} dir={t.dir} className={`${vazirmatn.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: theme, JS flag, preloader skip on repeat visits. */}
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <I18nProvider locale={locale}>
          <RootSync locale={locale} />
          <RenderAhead />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:z-[110] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-white focus:[inset-inline-start:0.75rem]"
          >
            {t.ui.skip}
          </a>
          <ParticleWorld />
          <Festive />
          <Preloader />
          <SmoothScroll />
          {/*
            Suspense boundaries split hydration into short pieces; everything is still in the
            prerendered HTML. A click on a part that has not hydrated yet hydrates it at once
            and is replayed, so nothing is lost.
          */}
          <Suspense>
            <PageTransition />
          </Suspense>
          <Suspense>
            <FxLayer />
          </Suspense>
          {/* No boundary: like the first section, the header must be in the first paint (see page.tsx). */}
          <SiteHeader />
          <main id="main" className="relative flex-1">
            {children}
          </main>
          <TechMarquee />
          <Suspense>
            <SiteFooter />
          </Suspense>
          <Suspense>
            <ScrollProgress />
          </Suspense>
          <Suspense>
            <ChatDock />
          </Suspense>
          {/* Last on purpose: a script here waits for the stylesheet, and the browser reads no
              further meanwhile. Higher up, the first paint could come without the headline. */}
          <script dangerouslySetInnerHTML={{ __html: preloaderScript }} />
        </I18nProvider>
      </body>
    </html>
  );
}
