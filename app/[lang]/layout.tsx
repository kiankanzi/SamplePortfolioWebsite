import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Vazirmatn } from "next/font/google";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { FxLayer } from "@/components/fx-layer";
import { I18nProvider } from "@/components/i18n";
import { PageTransition } from "@/components/page-transition";
import { RootSync } from "@/components/root-sync";
import { Preloader } from "@/components/preloader";
import { ScrollProgress } from "@/components/scroll-progress";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ParticleWorld } from "@/components/world/particle-world";
import { getContent, isLocale, locales } from "@/lib/content";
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

/* Both languages are prerendered: Persian at the root (/), English under /en. */
export async function generateStaticParams() {
  return locales.map((l) => ({ lang: l }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = getContent(await lang());
  return {
    title: { default: t.meta.title, template: `%s | ${t.site.name}` },
    description: t.site.description,
    alternates: { languages: { fa: "/", en: "/en" } },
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
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:z-[110] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-white focus:[inset-inline-start:0.75rem]"
          >
            {t.ui.skip}
          </a>
          <ParticleWorld />
          <Preloader />
          <SmoothScroll />
          <PageTransition />
          <FxLayer />
          <SiteHeader />
          <main id="main" className="relative flex-1">
            {children}
          </main>
          <SiteFooter />
          <ScrollProgress />
        </I18nProvider>
      </body>
    </html>
  );
}
