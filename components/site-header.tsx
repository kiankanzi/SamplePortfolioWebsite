"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Logo } from "@/components/logo";
import { RollText } from "@/components/ui";
import { nav, site, socials } from "@/lib/content";

const card =
  "lg lg-strong rounded-[1rem] transition-[transform,opacity,filter] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform";

export function SiteHeader() {
  const pathname = usePathname();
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

  const contactHref = pathname === "/" ? "#contact" : "/#contact";
  const stagger = (i: number) => ({ transitionDelay: open ? `${i * 70}ms` : `${(2 - i) * 50}ms` }) as CSSProperties;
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
            <Link href={contactHref} className="pill pill-accent group enter max-sm:hidden" style={{ "--i": 1 } as CSSProperties}>
              <span aria-hidden="true" className="pill-arrow">
                ←
              </span>
              <RollText>شروع پروژه</RollText>
              <span aria-hidden="true" className="pill-dot" />
            </Link>
            <button
              ref={menuBtn}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "بستن منو" : "باز کردن منو"}
              onClick={() => setOpen((v) => !v)}
              className="pill pill-light group enter"
              style={{ "--i": 2 } as CSSProperties}
            >
              <span className="inline-grid overflow-hidden leading-[1.5]" aria-hidden="true">
                <span className={`[grid-area:1/1] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "-translate-y-[105%]" : ""}`}>منو</span>
                <span className={`[grid-area:1/1] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "" : "translate-y-[105%]"}`}>بستن</span>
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

      <div
        id="site-menu"
        className={`fixed top-[4.75rem] z-50 flex w-[calc(100%-2rem)] flex-col gap-2 [inset-inline-end:1rem] sm:w-[22rem] sm:[inset-inline-end:1.5rem] md:top-[5.25rem] lg:[inset-inline-end:max(5vw,2.5rem)] ${
          open ? "" : "pointer-events-none invisible delay-500"
        }`}
      >
        <nav aria-label="منوی اصلی" className={`${card} p-2 ${open ? "" : closed}`} style={stagger(0)}>
          <ul>
            {nav.map((item, i) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    ref={i === 0 ? firstLink : undefined}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    tabIndex={open ? 0 : -1}
                    className="group flex items-center justify-between rounded-full px-4 py-2.5 transition-colors duration-300 hover:bg-white/10"
                  >
                    <RollText>{item.label}</RollText>
                    {active ? <span className="size-1.5 rounded-full bg-accent-bright shadow-[0_0_10px_rgb(91_143_240)] group-hover:hidden" /> : null}
                    <span aria-hidden="true" className="hidden text-accent-bright group-hover:inline">
                      ←
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={`${card} p-5 ${open ? "" : closed}`} style={stagger(1)}>
          <p className="text-2xl leading-snug font-medium">پروژه‌ای در ذهن دارید؟</p>
          <a
            href={`mailto:${site.email}`}
            dir="ltr"
            tabIndex={open ? 0 : -1}
            className="mt-3 block text-right text-muted underline decoration-white/20 underline-offset-4 hover:text-ink"
          >
            {site.email}
          </a>
          <Link
            href={contactHref}
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className="pill pill-accent group mt-4 w-full justify-center"
          >
            <RollText>شروع پروژه</RollText>
          </Link>
        </div>

        <div className={`${card} flex items-center justify-between px-5 py-4 ${open ? "" : closed}`} style={stagger(2)}>
          <span className="tag text-muted">Social</span>
          <ul className="flex gap-4 text-sm">
            {socials.map((s) => (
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
