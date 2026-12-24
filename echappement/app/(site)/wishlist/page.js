import { Suspense } from "react";
import Link from "next/link";
import { getWishlist } from "@/services/shop";
import { ProductCard } from "@/components/product/product-card";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata = { title: "Wishlist", robots: { index: false } };

async function Saved() {
  const items = await getWishlist();
  if (!items.length) {
    return (
      <EmptyState
        title="Nothing saved yet."
        actions={
          <Link href="/watches" className="btn btn-primary">
            Explore the watches
          </Link>
        }
      >
        Use the heart on any watch to keep it here. Sign in and your wishlist follows you to every device.
      </EmptyState>
    );
  }
  return (
    <>
      <p className="text-sm text-stone">
        {items.length} {items.length === 1 ? "watch" : "watches"} saved
      </p>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3 2xl:grid-cols-4">
        {items.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} sizes="(min-width: 1024px) 31vw, 46vw" />
          </li>
        ))}
      </ul>
    </>
  );
}

export default function WishlistPage() {
  return (
    <section className="shell pb-32 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
      <h1 className="display display-lg">Wishlist</h1>
      <div className="mt-12">
        <Suspense fallback={<div className="skeleton h-96" />}>
          <Saved />
        </Suspense>
      </div>
    </section>
  );
}
