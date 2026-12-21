import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";

export function ProductGrid({ products, priorityCount = 3, empty }) {
  if (!products.length) {
    return (
      <div className="py-24 text-center">
        <p className="display display-sm">Nothing matches, yet.</p>
        <p className="mx-auto mt-4 max-w-md text-sm text-ivory-dim">
          {empty ?? "Try removing a filter, or ask a client advisor: many references can be sourced on request."}
        </p>
        <Link href="/contact" className="btn btn-outline btn-sm mt-8">
          Contact the concierge
        </Link>
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-14 xs:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 2xl:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < priorityCount} sizes="(min-width: 1536px) 22vw, (min-width: 1024px) 30vw, (min-width: 400px) 45vw, 90vw" />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 6 }) {
  return (
    <div>
      <div className="h-16 border-y border-line" />
      <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-14 xs:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 2xl:grid-cols-4" aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <div className="skeleton aspect-[4/5]" />
            <div className="skeleton mt-4 h-3 w-20" />
            <div className="skeleton mt-3 h-5 w-40" />
          </li>
        ))}
      </ul>
    </div>
  );
}
