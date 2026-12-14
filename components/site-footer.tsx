"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHref, useT } from "@/components/i18n";
import { NextPage } from "@/components/next-page";
import { RollText } from "@/components/ui";
import { stripLocale } from "@/lib/content";

/* Short glass footer, then the band that leads on to the next page. */
export function SiteFooter() {
  const t = useT();
  const href = useHref();
  const page = stripLocale(usePathname());
  const next = t.nextPage[page] ?? t.nextPage["/"];

  return (
    <footer className="pt-10 md:pt-16">
      <div className="wrap pb-3">
        <div className="lg rounded-[var(--radius-stage)] px-6 py-7 md:px-10 md:py-9">
          <div className="grid grid-cols-2 gap-x-6 gap-y-7 text-sm md:grid-cols-12">
            <p className="col-span-2 max-w-xs text-xl leading-snug font-medium max-md:hidden md:col-span-5 md:text-2xl">{t.ui.tagline}</p>
            <ul className="space-y-1.5 md:col-span-2">
              {t.nav.map((item) => (
                <li key={item.href}>
                  <Link href={href(item.href)} className="group text-muted hover:text-ink">
                    <RollText>{item.label}</RollText>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="space-y-1.5 md:col-span-2">
              {t.socials.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noreferrer" className="group text-muted hover:text-ink">
                    <RollText>{item.label}</RollText>
                  </a>
                </li>
              ))}
            </ul>
            <div className="col-span-2 space-y-1.5 text-muted md:col-span-3">
              <a href={`mailto:${t.site.email}`} className="block text-ink hover:underline">
                <bdi>{t.site.email}</bdi>
              </a>
              <p>{t.site.address}</p>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-over/10 pt-5 text-xs text-muted">
            <p>{t.site.rights}</p>
            <button
              type="button"
              onClick={() => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }))}
              aria-label={t.ui.backToTop}
              className="pill pill-light size-10 justify-center p-0"
            >
              ↑
            </button>
          </div>
        </div>
      </div>
      <NextPage href={href(next.href)} label={next.label} arrow={t.arrow} />
    </footer>
  );
}
