import Link from "next/link";
import { site } from "@/lib/content";

/* Placeholder mark: two nodes joined by a line, the "connection" idea. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <circle cx="9" cy="22" r="5" fill="currentColor" />
      <circle cx="23" cy="10" r="5" className="fill-accent" />
      <path
        d="M12.5 18.5 19.5 13.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 text-xl font-bold transition-colors duration-500 ${inverted ? "text-paper" : "text-ink"}`}
      aria-label={`${site.name}، صفحهٔ اصلی`}
    >
      <LogoMark className="size-8 transition-transform duration-300 ease-out-soft group-hover:-rotate-12" />
      <span>{site.name}</span>
    </Link>
  );
}
