import Link from "next/link";
import type { ReactNode } from "react";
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
export function Eyebrow({ index, label }: { index: string; label: string; light?: boolean }) {
  return (
    <p className="tag flex items-center justify-end gap-2 text-muted" dir="ltr">
      <span className="text-accent-bright">{index}</span>
      <span className="h-px w-6 bg-white/20" />
      <Scramble text={label} />
    </p>
  );
}

/* Liquid-glass pill link; the arrow slides in and the dot shrinks on hover. */
export function PillLink({
  href,
  children,
  tone = "light",
  className = "",
}: {
  href: string;
  children: string;
  tone?: "dark" | "light" | "accent" | "paper";
  className?: string;
}) {
  const toneClass = tone === "accent" ? "pill-accent" : tone === "dark" ? "pill-dark" : "pill-light";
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
