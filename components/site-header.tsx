"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Logo } from "@/components/logo";
import { RollText } from "@/components/ui";
import { nav, site, socials } from "@/lib/content";

const card =
  "rounded-[0.9rem] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.4,0,0.1,1)] will-change-transform";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  // Close on route change.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Light text over dark sections ([data-theme="dark"]).
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = 36;
      const over = [...document.querySelectorAll<HTMLElement>('[data-theme="dark"]')].some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= y && r.bottom >= y;
      });
      setDark(over);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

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
  const stagger = (i: number) =>
    ({ transitionDelay: open ? `${i * 70}ms` : `${(2 - i) * 50}ms` }) as CSSProperties;
  const closed = "translate-y-[7rem] -rotate-[3.5deg] opacity-0";
  const light = dark && !open;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4 md:h-20">
          <div className="enter pointer-events-auto" style={{ "--i": 0 } as CSSProperties}>
            <Logo inverted={light} />
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <Link href={contactHref} className="pill pill-dark group enter max-sm:hidden" style={{ "--i": 1 } as CSSProperties}>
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
              className={`pill group enter ${open ? "bg-paper" : "pill-light"}`}
              style={{ "--i": 2 } as CSSProperties}
            >
              <span className="inline-grid overflow-hidden leading-[1.5]" aria-hidden="true">
                <span className={`[grid-area:1/1] transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.1,1)] ${open ? "-translate-y-[105%]" : ""}`}>منو</span>
                <span className={`[grid-area:1/1] transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.1,1)] ${open ? "" : "translate-y-[105%]"}`}>بستن</span>
              </span>
              <span
                aria-hidden="true"
                className={`flex gap-[0.18em] transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.1,1)] group-hover:rotate-90 ${open ? "rotate-90" : ""}`}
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
        <nav
          aria-label="منوی اصلی"
          className={`${card} bg-paper p-2 shadow-[0_20px_50px_-25px_rgba(11,11,15,0.25)] ${open ? "" : closed}`}
          style={stagger(0)}
        >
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
                    className="group flex items-center justify-between rounded-full px-4 py-2.5 transition-colors duration-300 hover:bg-surface"
                  >
                    <RollText>{item.label}</RollText>
                    {active ? <span className="size-1.5 rounded-full bg-ink group-hover:hidden" /> : null}
                    <span aria-hidden="true" className="hidden text-accent group-hover:inline">
                      ←
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={`${card} bg-paper p-5 ${open ? "" : closed}`} style={stagger(1)}>
          <p className="text-2xl leading-snug font-medium">پروژه‌ای در ذهن دارید؟</p>
          <a
            href={`mailto:${site.email}`}
            dir="ltr"
            tabIndex={open ? 0 : -1}
            className="mt-3 block text-right text-muted underline decoration-line underline-offset-4 hover:text-ink"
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

        <div className={`${card} flex items-center justify-between bg-graphite px-5 py-4 text-paper ${open ? "" : closed}`} style={stagger(2)}>
          <span className="tag text-paper/60">Social</span>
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
