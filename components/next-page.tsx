import Link from "next/link";
import { CrossRow } from "@/components/ui";

/* Glass band at the foot of every page that leads on to the next one. */
export function NextPage({ href, label, arrow }: { href: string; label: string; arrow: string }) {
  return (
    <div className="wrap pb-24 md:pb-28">
      <Link href={href} className="next-card lg group block rounded-[var(--radius-stage)] px-6 pt-7 pb-5 md:px-10 md:pt-10">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="tag text-muted">Next page</p>
            <p className="glow mt-3 text-3xl font-medium md:text-5xl">
              <span className="next-title">{label}</span>
            </p>
          </div>
          <span className="flex items-center gap-3 pb-2">
            <span className="next-track relative block h-px w-24 overflow-hidden md:w-40">
              <span className="next-fill absolute inset-0 bg-accent-bright ltr:origin-left rtl:origin-right" />
            </span>
            <span aria-hidden="true" className="next-arrow">
              {arrow}
            </span>
          </span>
        </div>
        <CrossRow className="mt-8" />
      </Link>
    </div>
  );
}
