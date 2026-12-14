"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useT } from "@/components/i18n";
import { localePath, stripLocale } from "@/lib/content";

type Theme = "dark" | "light";

/* The theme lives on <html data-theme>, set before first paint by the head script. */
const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};
const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#eef0f5" : "#05060a");
}

/* Light / dark switch: a glass button with a sun or a moon. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const t = useT();
  const theme = useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={next === "light" ? t.ui.lightMode : t.ui.darkMode}
      title={next === "light" ? t.ui.lightMode : t.ui.darkMode}
      className={`pill pill-light group size-11 justify-center p-0 ${className}`}
    >
      <span className="relative block size-[1.15rem]">
        {/* Sun */}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`absolute inset-0 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${theme === "light" ? "rotate-0 opacity-100" : "-rotate-90 scale-50 opacity-0"}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
        </svg>
        {/* Moon */}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`absolute inset-0 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${theme === "dark" ? "rotate-0 opacity-100" : "rotate-90 scale-50 opacity-0"}`}
          fill="currentColor"
        >
          <path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z" />
        </svg>
      </span>
    </button>
  );
}

/* Switches to the same page in the other language (Persian ↔ English). */
export function LanguageSwitch({ className = "", prefetch }: { className?: string; prefetch?: false }) {
  const t = useT();
  const pathname = usePathname();
  const other = t.locale === "fa" ? "en" : "fa";
  const href = localePath(other, stripLocale(pathname));
  return (
    <Link
      href={href}
      prefetch={prefetch}
      hrefLang={other}
      lang={other}
      aria-label={`${t.ui.language}: ${t.ui.switchTo}`}
      className={`pill pill-light group min-w-11 justify-center px-3 font-mono text-[0.8rem] tracking-wider ${className}`}
    >
      <span className="roll">
        <span>{other === "en" ? "EN" : "فا"}</span>
        <span aria-hidden="true">{other === "en" ? "EN" : "فا"}</span>
      </span>
    </Link>
  );
}
