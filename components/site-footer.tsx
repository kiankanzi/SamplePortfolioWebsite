"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SnowCap } from "@/components/festive-decor";
import { useHref, useT } from "@/components/i18n";
import { NextPage } from "@/components/next-page";
import { RollText } from "@/components/ui";
import { stripLocale } from "@/lib/content";
import { easeInOut } from "@/lib/scroll";

/* Arrow that slides in beside a footer link on hover: along the reading direction
   for pages on this site, diagonally outward for links that leave it. */
function LinkArrow({ out = false, rtl }: { out?: boolean; rtl: boolean }) {
  const d = out
    ? rtl
      ? "M11 11 5 5M10 5H5v5"
      : "M5 11l6-6M6 5h5v5"
    : rtl
      ? "M13 8H3M7 4 3 8l4 4"
      : "M3 8h10M9 4l4 4-4 4";
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={out ? "f-arrow is-out" : "f-arrow"}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const UpArrow = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 13V3M4 7l4-4 4 4" />
  </svg>
);

/* Short glass footer, then the band that leads on to the next page. */
export function SiteFooter() {
  const t = useT();
  const href = useHref();
  const page = stripLocale(usePathname());
  const next = t.nextPage[page] ?? t.nextPage["/"];
  const rtl = t.dir === "rtl";

  const toTop = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.__lenis) window.__lenis.scrollTo(0, still ? { immediate: true } : { duration: 1.2, easing: easeInOut });
    else window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  };

  return (
    <footer className="pt-3">
      <div className="wrap pb-3">
        <div className="lg rounded-[var(--radius-stage)] px-6 py-7 md:px-10 md:py-9">
          <SnowCap />
          <div className="grid grid-cols-2 gap-x-6 gap-y-7 text-sm md:grid-cols-12">
            <p className="col-span-2 max-w-xs text-xl leading-snug font-medium max-md:hidden md:col-span-5 md:text-2xl">{t.ui.tagline}</p>
            <ul className="space-y-1.5 md:col-span-2">
              {t.nav.map((item) => (
                <li key={item.href}>
                  <Link href={href(item.href)} className="f-link group text-muted hover:text-ink">
                    <RollText>{item.label}</RollText>
                    <LinkArrow rtl={rtl} />
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="space-y-1.5 md:col-span-2">
              {t.socials.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noreferrer" className="f-link group text-muted hover:text-ink">
                    <RollText>{item.label}</RollText>
                    <LinkArrow out rtl={rtl} />
                  </a>
                </li>
              ))}
            </ul>
            <div className="col-span-2 space-y-2 text-muted md:col-span-3">
              <p className="flex w-fit items-center gap-2 rounded-full border border-over/10 bg-over/[0.04] px-3 py-1 text-xs text-ink">
                <span aria-hidden="true" className="avail-dot" />
                {t.ui.available}
              </p>
              <a href={`mailto:${t.site.email}`} className="f-link f-mail flex w-fit text-ink">
                <bdi>{t.site.email}</bdi>
                <LinkArrow out rtl={rtl} />
              </a>
              <p>{t.site.address}</p>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-over/10 pt-5 text-xs text-muted">
            <p>{t.site.rights}</p>
            <button
              type="button"
              onClick={toTop}
              aria-label={t.ui.backToTop}
              title={t.ui.backToTop}
              className="btt pill pill-light size-10 justify-center p-0"
            >
              <span aria-hidden="true" className="btt-icon">
                <UpArrow />
                <UpArrow />
              </span>
            </button>
          </div>
        </div>
      </div>
      <NextPage href={href(next.href)} label={next.label} arrow={t.arrow} />
    </footer>
  );
}
