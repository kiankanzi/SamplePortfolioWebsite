import Link from "next/link";
import type { CSSProperties } from "react";
import { site } from "@/lib/content";

/* Placeholder mark: two nodes joined by a line, the "connection" idea. */
export function LogoMark({ className = "", headerLogo = false }: { className?: string; headerLogo?: boolean }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
      data-header-logo={headerLogo ? "" : undefined}
    >
      <circle cx="9" cy="22" r="5" fill="currentColor" />
      <circle cx="23" cy="10" r="5" className="fill-accent-bright" />
      <path
        d="M12.5 18.5 19.5 13.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ inverted = false, header = false }: { inverted?: boolean; header?: boolean }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 text-xl font-bold transition-colors duration-500 text-ink ${inverted ? "opacity-100" : ""}`}
      aria-label={`${site.name}، صفحهٔ اصلی`}
    >
      <LogoMark headerLogo={header} className="size-8 transition-transform duration-300 ease-out-soft group-hover:-rotate-12" />
      <span className={header ? "enter" : undefined} style={header ? ({ "--i": 1 } as CSSProperties) : undefined}>
        {site.name}
      </span>
    </Link>
  );
}
