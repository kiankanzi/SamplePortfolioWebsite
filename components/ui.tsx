import Link from "next/link";
import type { ReactNode } from "react";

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

/* Small mono index above a heading: "03 —— SELECTED WORK". */
export function Eyebrow({ index, label, light = false }: { index: string; label: string; light?: boolean }) {
  return (
    <p className={`tag flex items-center justify-end gap-2 ${light ? "text-paper/60" : "text-muted"}`} dir="ltr">
      <span className={light ? "text-paper" : "text-accent"}>{index}</span>
      <span className={`h-px w-6 ${light ? "bg-paper/25" : "bg-line"}`} />
      <span>{label}</span>
    </p>
  );
}

/* Pill link: dark, light or accent; the arrow slides in and the dot shrinks on hover. */
export function PillLink({
  href,
  children,
  tone = "dark",
  className = "",
}: {
  href: string;
  children: string;
  tone?: "dark" | "light" | "accent" | "paper";
  className?: string;
}) {
  const toneClass =
    tone === "dark" ? "pill-dark" : tone === "light" ? "pill-light" : tone === "accent" ? "pill-accent" : "bg-paper hover:bg-surface";
  return (
    <Link href={href} className={`pill group ${toneClass} ${className}`}>
      <span aria-hidden="true" className="pill-arrow">
        ←
      </span>
      <RollText>{children}</RollText>
      <span aria-hidden="true" className="pill-dot" />
    </Link>
  );
}
