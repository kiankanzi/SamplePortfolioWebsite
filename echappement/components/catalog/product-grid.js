import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";

const GRID = "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 xl:grid-cols-3";

export function ProductGrid({ products, priorityCount = 3, empty, resetHref }) {
  if (!products.length) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <p className="display display-sm">No watches match.</p>
        <p className="mt-4 text-ink-soft">
          {empty ?? "Try removing a filter, or ask a client advisor: many references can be sourced on request."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {resetHref && (
            <Link href={resetHref} className="btn btn-primary btn-sm">
              Clear all filters
            </Link>
          )}
          <Link href="/contact" className="btn btn-outline btn-sm">
            Contact a client advisor
          </Link>
        </div>
      </div>
    );
  }
  return (
    <ul className={GRID}>
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < priorityCount} sizes="(min-width: 1280px) 24vw, (min-width: 1024px) 34vw, 46vw" />
        </li>
      ))}
    </ul>
  );
}

// Holds the layout of the real listing (filters left, grid right) while results load.
export function ProductGridSkeleton({ count = 6 }) {
  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[16rem_minmax(0,1fr)] xl:gap-16" aria-busy="true">
      <div className="hidden space-y-4 lg:block" aria-hidden>
        <div className="skeleton h-6 w-20" />
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="skeleton h-4 w-full" />
        ))}
      </div>
      <div>
        <div className="h-12 border-b border-line" aria-hidden />
        <ul className={`mt-10 ${GRID}`} aria-hidden>
          {Array.from({ length: count }, (_, i) => (
            <li key={i}>
              <div className="skeleton aspect-[4/5] rounded-tile" />
              <div className="skeleton mt-5 h-3.5 w-1/3" />
              <div className="skeleton mt-3 h-5 w-3/4" />
              <div className="skeleton mt-4 h-4 w-1/2" />
            </li>
          ))}
        </ul>
        <p className="sr-only" role="status">Loading watches…</p>
      </div>
    </div>
  );
}
