"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useHref, useT } from "@/components/i18n";

/* Placeholder mark: two nodes joined by a line, the "connection" idea. */
export function LogoMark({ className = "", headerLogo = false }: { className?: string; headerLogo?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="none" data-header-logo={headerLogo ? "" : undefined}>
      <circle cx="9" cy="22" r="5" fill="currentColor" />
      <circle cx="23" cy="10" r="5" className="fill-accent-bright" />
      <path d="M12.5 18.5 19.5 13.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ header = false }: { header?: boolean }) {
  const t = useT();
  const href = useHref();
  return (
    <Link
      href={href("/")}
      className="group inline-flex items-center gap-2.5 text-xl font-bold text-ink"
      aria-label={`${t.site.name}, ${t.ui.home}`}
    >
      <LogoMark headerLogo={header} className="size-8 transition-transform duration-300 ease-out-soft group-hover:-rotate-12" />
      <span className={header ? "enter" : undefined} style={header ? ({ "--i": 1 } as CSSProperties) : undefined}>
        {t.site.name}
      </span>
    </Link>
  );
}
