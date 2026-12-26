"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { SantaHat } from "@/components/festive-decor";
import { useHref, useT } from "@/components/i18n";
import { MARK_R, MARK_RIBBON, MARK_VIEWBOX, WORDMARK, WORDMARK_VIEWBOX } from "@/lib/brand";

/* The Ravand mark: a ribbon folded into an R. Drawn in the current text colour. */
export function LogoMark({ className = "", headerLogo = false }: { className?: string; headerLogo?: boolean }) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      aria-hidden="true"
      className={className}
      fill="currentColor"
      data-header-logo={headerLogo ? "" : undefined}
    >
      <path className="logo-ribbon" d={MARK_RIBBON} />
      <path d={MARK_R} />
    </svg>
  );
}

/* The "Ravand" wordmark as outlines, so it looks the same in every language and font state. */
export function Wordmark({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox={WORDMARK_VIEWBOX} aria-hidden="true" className={className} style={style} fill="currentColor">
      <path d={WORDMARK} />
    </svg>
  );
}

export function Logo({ header = false }: { header?: boolean }) {
  const t = useT();
  const href = useHref();
  return (
    <Link
      href={href("/")}
      // The lockup reads left to right in both languages: it is a picture, not text.
      dir="ltr"
      className="group logo inline-flex items-center gap-[0.8rem] text-ink"
      aria-label={`${t.site.name}${t.locale === "fa" ? "، " : ", "}${t.ui.home}`}
    >
      <span className="relative">
        <LogoMark headerLogo={header} className="h-[1.6rem] w-auto" />
        {header ? <SantaHat className="festive-hat" /> : null}
      </span>
      <Wordmark
        className={`h-[0.95rem] w-auto ${header ? "enter" : ""}`}
        style={header ? ({ "--i": 1 } as CSSProperties) : undefined}
      />
    </Link>
  );
}
