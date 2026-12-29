"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Holly } from "@/components/festive-decor";
import { useT } from "@/components/i18n";
import { Scramble } from "@/components/scramble";

/* Label that rolls up on hover of its .group parent; the copy is hidden from screen readers. */
export function RollText({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

/* Row of registration marks with an optional centred label. */
export function CrossRow({ label, className = "" }: { label?: ReactNode; className?: string }) {
  return (
    <div className={`cross-row ${className}`} aria-hidden={label ? undefined : true}>
      <span aria-hidden="true">+</span>
      <span aria-hidden="true" className="max-sm:hidden">+</span>
      {label ? <span className="font-sans text-xs text-muted">{label}</span> : <span aria-hidden="true">+</span>}
      <span aria-hidden="true" className="max-sm:hidden">+</span>
      <span aria-hidden="true">+</span>
    </div>
  );
}

/* Small mono index above a heading: "03 —— SELECTED WORK", the label decodes into view. */
export function Eyebrow({ index, label }: { index: string; label: string }) {
  const t = useT();
  return (
    <p className={`tag flex items-center gap-2 text-muted ${t.dir === "rtl" ? "justify-end" : "justify-start"}`} dir="ltr">
      <span className="text-accent-bright">{index}</span>
      <span className="h-px w-6 bg-gradient-to-r from-accent-bright to-live" />
      <Scramble text={label} />
      <Holly className="h-[1.4em] w-auto" />
    </p>
  );
}

/* Liquid-glass pill link; the arrow slides in and the dot shrinks on hover. */
export function PillLink({
  href,
  children,
  tone = "light",
  className = "",
  onClick,
}: {
  href: string;
  children: string;
  tone?: "dark" | "light" | "accent";
  className?: string;
  onClick?: () => void;
}) {
  const t = useT();
  const toneClass = tone === "accent" ? "pill-accent" : tone === "dark" ? "pill-dark" : "pill-light";
  return (
    <Link href={href} onClick={onClick} className={`pill group ${toneClass} ${className}`}>
      <span aria-hidden="true" className="pill-arrow">
        {t.arrow}
      </span>
      <RollText>{children}</RollText>
      <span aria-hidden="true" className="pill-dot" />
    </Link>
  );
}
