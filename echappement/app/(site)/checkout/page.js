import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { requireUser } from "@/lib/auth/guards";
import { getCart } from "@/services/shop";
import { getSettings } from "@/services/settings";
import { computeTotals } from "@/services/orders";
import { CheckoutForm } from "@/features/shop/checkout-form";
import { OrderSummary } from "@/features/shop/order-summary";
import { formatPrice, formatPriceExact } from "@/lib/format";

export const metadata = { title: "Checkout", robots: { index: false } };

async function Checkout() {
  const user = await requireUser("/checkout");
  const [cart, settings] = await Promise.all([getCart(), getSettings()]);
  const lines = cart.items.filter((l) => l.available);
  if (!lines.length || cart.items.some((l) => !l.available)) {
    return (
      <div className="border-t border-line py-20">
        <p className="display display-sm">{lines.length ? "Your bag needs a look first." : "Your bag is empty."}</p>
        <p className="mt-4 max-w-md text-ivory-dim">
          {lines.length ? "Some pieces are no longer available online. Remove them from your bag to continue." : "Add a watch to your bag to reserve it."}
        </p>
        <Link href={lines.length ? "/cart" : "/watches"} className="btn btn-primary mt-10">
          {lines.length ? "Review your bag" : "Explore the watches"}
        </Link>
      </div>
    );
  }
  const totals = computeTotals(cart.subtotalCents, settings);
  return (
    <div className="grid gap-16 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <CheckoutForm user={{ name: user.name, phone: user.phone }} total={formatPriceExact(totals.totalCents, settings.currency)} />
      </div>
      <aside className="lg:col-span-5">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <ul className="mb-8 grid gap-5">
            {lines.map(({ product: p, quantity, lineCents }) => (
              <li key={p.id} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-4">
                <span className="relative aspect-[4/5] bg-surface">
                  {p.mainImage && <Image src={p.mainImage} alt="" fill sizes="72px" className="object-contain" />}
                </span>
                <span className="min-w-0">
                  <span className="eyebrow block text-muted">{p.brand.name}</span>
                  <span className="mt-1 block truncate font-display text-lg">{p.name}</span>
                  <span className="text-xs text-muted">Qty {quantity}</span>
                </span>
                <span className="num text-sm">{formatPrice(lineCents, p.currency)}</span>
              </li>
            ))}
          </ul>
          <OrderSummary totals={totals} currency={settings.currency} />
          <p className="mt-6 text-xs text-muted">Signed in as {user.email}</p>
        </div>
      </aside>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <section className="shell pb-32 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
      <p className="eyebrow text-gold">Checkout</p>
      <h1 className="display display-lg mt-5">Reserve your watch</h1>
      <div className="mt-14">
        <Suspense fallback={<div className="skeleton h-[40rem]" />}>
          <Checkout />
        </Suspense>
      </div>
    </section>
  );
}
