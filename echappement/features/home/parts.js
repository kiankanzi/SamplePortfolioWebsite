import Link from "next/link";
import { ArrowRight } from "lucide-react";

// The two ways onward the homepage uses: a pill for the main step, an underlined line for the rest.
export function Arrow({ className = "" }) {
  return <ArrowRight className={`size-4 transition-transform duration-300 ease-lux group-hover/go:translate-x-1 ${className}`} strokeWidth={1.4} aria-hidden />;
}

export function Pill({ href, children, outline = false, className = "" }) {
  return (
    <Link href={href} className={`group/go btn ${outline ? "btn-outline" : "btn-primary"} ${className}`}>
      {children}
      <Arrow />
    </Link>
  );
}

export function More({ href, children, className = "" }) {
  return (
    <Link href={href} className={`group/go inline-flex min-h-11 items-center gap-2.5 text-[0.9375rem] font-medium text-ink ${className}`}>
      <span className="link link-static">{children}</span>
      <Arrow />
    </Link>
  );
}
