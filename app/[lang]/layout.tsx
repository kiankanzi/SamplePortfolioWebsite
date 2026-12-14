import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { JetBrains_Mono, Vazirmatn } from "next/font/google";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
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
import { ParticleWorld } from "@/components/world/particle-world";
import { getContent, isLocale, locales } from "@/lib/content";
import { alternatesFor } from "@/lib/i18n-server";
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

/*
  Absolute origin for canonical and language links: SITE_URL when set (for a custom
  domain), otherwise the production URL Vercel provides, otherwise local.
*/
const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

/* Both languages are prerendered: Persian at the root (/), English under /en. */
export async function generateStaticParams() {
  return locales.map((l) => ({ lang: l }));
}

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
      locale: t.locale === "fa" ? "fa_IR" : "en_US",
      type: "website",
    },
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
          <Suspense>
            <SiteHeader />
          </Suspense>
          <main id="main" className="relative flex-1">
            {children}
          </main>
          <Suspense>
            <SiteFooter />
          </Suspense>
          <Suspense>
            <ScrollProgress />
          </Suspense>
        </I18nProvider>
      </body>
    </html>
  );
}
