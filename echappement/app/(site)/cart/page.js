import { Suspense } from "react";
import Link from "next/link";
import { getCart, MAX_PER_ITEM } from "@/services/shop";
import { getSettings } from "@/services/settings";
import { computeTotals } from "@/services/orders";
import { CartLine } from "@/features/shop/cart-line";
import { OrderSummary } from "@/features/shop/order-summary";

export const metadata = { title: "Your bag", robots: { index: false } };

async function Bag() {
  const [cart, settings] = await Promise.all([getCart(), getSettings()]);
  if (!cart.items.length) {
    return (
      <div className="border-t border-line py-20">
        <p className="display display-sm">Your bag is empty.</p>
        <p className="mt-4 max-w-md text-ivory-dim">Watches you add appear here and are kept for you when you sign in on another device.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/watches" className="btn btn-primary">
            Explore the watches
          </Link>
          <Link href="/wishlist" className="btn btn-outline">
            Your wishlist
          </Link>
        </div>
      </div>
    );
  }
  const totals = computeTotals(cart.subtotalCents, settings);
  const blocked = cart.items.some((l) => !l.available);
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <ul className="border-b border-line lg:col-span-8">
        {cart.items.map((line) => (
          <CartLine key={line.product.id} line={line} max={MAX_PER_ITEM} />
        ))}
      </ul>
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <OrderSummary totals={totals} currency={settings.currency}>
            {blocked && <p className="mt-6 text-sm text-danger">Remove the pieces that are no longer available to continue.</p>}
            {blocked || !cart.count ? (
              <span className="btn btn-primary btn-block mt-8 opacity-40" aria-disabled="true">
                Continue to checkout
              </span>
            ) : (
              <Link href="/checkout" className="btn btn-primary btn-block mt-8">
                Continue to checkout
              </Link>
            )}
            <p className="mt-5 text-xs leading-relaxed text-muted">
              Checkout reserves the watches for you. A client advisor then confirms payment and insured delivery with you directly. Up to {MAX_PER_ITEM} of any reference per client.
            </p>
          </OrderSummary>
        </div>
      </aside>
    </div>
  );
}

export default function CartPage() {
  return (
    <section className="shell pb-32 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
      <h1 className="display display-lg">Your bag</h1>
      <div className="mt-12">
        <Suspense fallback={<div className="skeleton h-96" />}>
          <Bag />
        </Suspense>
      </div>
    </section>
  );
}
