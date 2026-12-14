"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LanguageSwitch, ThemeToggle } from "@/components/display-controls";
import { useHref, useT } from "@/components/i18n";
import { Logo } from "@/components/logo";
import { RollText } from "@/components/ui";
import { stripLocale } from "@/lib/content";

const card =
  "lg lg-strong rounded-[1rem] transition-[transform,opacity,filter] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform";

export function SiteHeader() {
  const t = useT();
  const href = useHref();
  const pathname = usePathname();
  const page = stripLocale(pathname);
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  // Close on route change.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const contactHref = page === "/" ? "#contact" : href("/#contact");
  const stagger = (i: number) => ({ transitionDelay: open ? `${i * 70}ms` : `${(3 - i) * 50}ms` }) as CSSProperties;
  // Closed cards sink, tilt and blur away; opening, they float up into place.
  const closed = "translate-y-[5rem] -rotate-[3deg] scale-95 opacity-0 blur-sm";

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4 md:h-20">
          <div className="pointer-events-auto">
            <Logo header />
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <div className="enter flex items-center gap-2 max-md:hidden" style={{ "--i": 1 } as CSSProperties}>
              <LanguageSwitch />
              <ThemeToggle />
            </div>
            <Link href={contactHref} className="pill pill-accent group enter max-sm:hidden" style={{ "--i": 2 } as CSSProperties}>
              <span aria-hidden="true" className="pill-arrow">
                {t.arrow}
              </span>
              <RollText>{t.ui.startProject}</RollText>
              <span aria-hidden="true" className="pill-dot" />
            </Link>
            <button
              ref={menuBtn}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? t.ui.closeMenu : t.ui.openMenu}
              onClick={() => setOpen((v) => !v)}
              className="pill pill-light group enter"
              style={{ "--i": 3 } as CSSProperties}
            >
              <span className="inline-grid overflow-hidden leading-[1.5]" aria-hidden="true">
                <span className={`[grid-area:1/1] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "-translate-y-[105%]" : ""}`}>
                  {t.ui.menu}
                </span>
                <span className={`[grid-area:1/1] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "" : "translate-y-[105%]"}`}>
                  {t.ui.close}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`flex gap-[0.18em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90 ${open ? "rotate-90" : ""}`}
              >
                <span className="size-[0.28em] rounded-full bg-current" />
                <span className="size-[0.28em] rounded-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Click-away layer */}
      <div aria-hidden="true" onClick={() => setOpen(false)} className={`fixed inset-0 z-40 ${open ? "" : "pointer-events-none"}`} />

      {/* The closed menu stays in the page for its animation; its links prefetch only once it opens. */}
      <div
        id="site-menu"
        className={`fixed top-[4.75rem] z-50 flex w-[calc(100%-2rem)] flex-col gap-2 [inset-inline-end:1rem] sm:w-[22rem] sm:[inset-inline-end:1.5rem] md:top-[5.25rem] lg:[inset-inline-end:max(5vw,2.5rem)] ${
          open ? "" : "pointer-events-none invisible delay-500"
        }`}
      >
        <nav aria-label={t.ui.mainMenu} className={`${card} p-2 ${open ? "" : closed}`} style={stagger(0)}>
          <ul>
            {t.nav.map((item, i) => {
              const active = page === item.href;
              return (
                <li key={item.href}>
                  <Link
                    ref={i === 0 ? firstLink : undefined}
                    href={href(item.href)}
                    prefetch={open ? undefined : false}
                    aria-current={active ? "page" : undefined}
                    tabIndex={open ? 0 : -1}
                    className="group flex items-center justify-between rounded-full px-4 py-2.5 transition-colors duration-300 hover:bg-over/10"
                  >
                    <RollText>{item.label}</RollText>
                    {active ? <span className="size-1.5 rounded-full bg-accent-bright shadow-[0_0_10px_var(--color-accent-bright)] group-hover:hidden" /> : null}
                    <span aria-hidden="true" className="hidden text-accent-bright group-hover:inline">
                      {t.arrow}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Language and light/dark: always here, and in the header on wider screens. */}
        <div className={`${card} flex items-center justify-between px-4 py-3 ${open ? "" : closed}`} style={stagger(1)}>
          <span className="text-sm text-muted">{t.ui.settings}</span>
          <div className="flex items-center gap-2">
            <LanguageSwitch prefetch={open ? undefined : false} />
            <ThemeToggle />
          </div>
        </div>

        <div className={`${card} p-5 ${open ? "" : closed}`} style={stagger(2)}>
          <p className="text-2xl leading-snug font-medium">{t.ui.projectInMind}</p>
          <a
            href={`mailto:${t.site.email}`}
            dir="ltr"
            tabIndex={open ? 0 : -1}
            className="mt-3 block text-muted underline decoration-over/20 underline-offset-4 hover:text-ink"
            style={{ textAlign: t.dir === "rtl" ? "right" : "left" }}
          >
            {t.site.email}
          </a>
          <Link
            href={contactHref}
            prefetch={open ? undefined : false}
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className="pill pill-accent group mt-4 w-full justify-center"
          >
            <RollText>{t.ui.startProject}</RollText>
          </Link>
        </div>

        <div className={`${card} flex items-center justify-between px-5 py-4 ${open ? "" : closed}`} style={stagger(3)}>
          <span className="tag text-muted">Social</span>
          <ul className="flex gap-4 text-sm">
            {t.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1} className="group">
                  <RollText>{s.label}</RollText>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
