"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { Logo } from "@/components/logo";
import { nav } from "@/lib/content";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu when the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open
          ? "border-line bg-paper/85 backdrop-blur-md"
          : "border-transparent bg-paper/0"
      }`}
    >
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-6">
        <div className="enter" style={{ "--i": 0 } as CSSProperties}>
          <Logo />
        </div>

        <nav aria-label="منوی اصلی" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {nav.map((item, i) => {
              const active = pathname === item.href;
              return (
                <li key={item.href} className="enter" style={{ "--i": 0.6 + i * 0.4 } as CSSProperties}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-full px-4 py-2 text-[0.95rem] transition-colors ${
                      active
                        ? "text-ink"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute inset-x-4 -bottom-0.5 h-px origin-right bg-accent transition-transform duration-300 ease-out-soft ${
                        active ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="enter flex items-center gap-2" style={{ "--i": 2.2 } as CSSProperties}>
          <Link
            href="/#contact"
            className="hidden h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-paper transition-[background-color,transform] duration-200 hover:bg-accent active:scale-[0.97] sm:inline-flex"
          >
            شروع پروژه
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-line md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "بستن منو" : "باز کردن منو"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-4">
              <span
                className={`absolute inset-x-0 top-0 h-[1.5px] bg-ink transition-transform duration-300 ${open ? "translate-y-[5.25px] rotate-45" : ""}`}
              />
              <span
                className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-ink transition-transform duration-300 ${open ? "-translate-y-[5.25px] -rotate-45" : ""}`}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 top-[4.5rem] bottom-0 bg-paper md:hidden"
      >
        <nav aria-label="منوی موبایل" className="wrap flex h-full flex-col py-8">
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href} className="border-b border-line">
                <Link
                  href={item.href}
                  className="flex items-center justify-between py-5 text-2xl font-bold"
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                  <span aria-hidden="true" className="text-faint">
                    ←
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/#contact"
            className="mt-auto inline-flex h-14 items-center justify-center rounded-full bg-accent text-lg font-medium text-paper"
          >
            شروع پروژه
          </Link>
        </nav>
      </div>
    </header>
  );
}
