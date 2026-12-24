import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { getUserOrder } from "@/services/orders";
import { paymentInstructions, paymentLabel } from "@/services/payments";
import { getSettings } from "@/services/settings";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, formatDateTime, formatPriceExact } from "@/lib/format";
import { OrderSummary } from "@/features/shop/order-summary";
import { CancelOrderButton } from "@/features/account/account-forms";

export const metadata = { title: "Order", robots: { index: false } };

// A private page with an unbounded set of order numbers: nothing to prerender, so render per request.
export const instant = false;

async function Order({ params, searchParams }) {
  const [{ number }, sp] = await Promise.all([params, searchParams]);
  const user = await requireUser(`/account/orders/${encodeURIComponent(number)}`);
  const [order, settings] = await Promise.all([getUserOrder(user.id, number), getSettings()]);
  if (!order) notFound();
  const placed = sp.placed === "1";
  const address = order.shippingAddress ?? {};
  const awaiting = order.status === "PENDING_PAYMENT";

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-xs text-stone">
        <Link href="/account" className="link hover:text-ink">
          Account
        </Link>
      </nav>
      {placed && awaiting && (
        <div role="status" className="mt-10 rounded-panel bg-linen/70 p-6 sm:p-8">
          <p className="eyebrow text-stone">Reserved</p>
          <p className="display display-sm mt-3">Thank you. Your watch is set aside.</p>
          <p className="mt-4 max-w-2xl text-ink-soft">{paymentInstructions(order) ?? settings.orderNote}</p>
        </div>
      )}
      <header className="mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-8">
        <div>
          <p className="eyebrow text-stone">Order</p>
          <h1 className="num mt-4 text-3xl tracking-wide sm:text-4xl">{order.number}</h1>
          <p className="mt-3 text-sm text-stone">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <dl className="flex gap-10 text-sm">
          <div>
            <dt className="text-xs text-stone">Status</dt>
            <dd className="mt-1">{ORDER_STATUS_LABELS[order.status]}</dd>
          </div>
          <div>
            <dt className="text-xs text-stone">Payment</dt>
            <dd className="mt-1">{PAYMENT_STATUS_LABELS[order.paymentStatus]}</dd>
          </div>
        </dl>
      </header>

      <div className="mt-14 grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ul>
            {order.items.map((it) => (
              <li key={it.id} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-5 border-b border-line py-6">
                <span className="relative aspect-[4/5] tile">{it.imageUrl && <Image src={it.imageUrl} alt="" fill sizes="88px" className="object-contain" />}</span>
                <span className="min-w-0">
                  <span className="eyebrow block text-stone">{it.brandName}</span>
                  <span className="mt-1 block font-display text-xl">{it.productName}</span>
                  <span className="text-xs text-stone">
                    {it.sku} · Qty {it.quantity}
                  </span>
                </span>
                <span className="num text-sm">{formatPriceExact(it.unitPriceCents * it.quantity, order.currency)}</span>
              </li>
            ))}
          </ul>

          <section aria-labelledby="history" className="mt-14">
            <h2 id="history" className="eyebrow text-stone">
              History
            </h2>
            <ol className="mt-6 border-l border-line">
              {order.events.map((ev) => (
                <li key={ev.id} className="relative pb-6 pl-6 last:pb-0">
                  <span className="absolute -left-[3px] top-2 size-[5px] bg-brass" aria-hidden />
                  <p className="text-sm">{ev.message}</p>
                  <p className="mt-1 text-xs text-stone">{formatDateTime(ev.createdAt)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="grid content-start gap-10 lg:col-span-5">
          <OrderSummary totals={order} currency={order.currency} />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <h2 className="eyebrow text-stone">Delivery</h2>
              <address className="mt-4 text-sm not-italic leading-relaxed text-ink-soft">
                {[address.name, address.line1, address.line2, `${address.postcode ?? ""} ${address.city ?? ""}`.trim(), address.country, address.phone]
                  .filter(Boolean)
                  .map((l, i) => (
                    <span key={i} className="block">
                      {l}
                    </span>
                  ))}
              </address>
            </div>
            <div>
              <h2 className="eyebrow text-stone">Payment</h2>
              <p className="mt-4 text-sm text-ink-soft">{paymentLabel(order.paymentProvider)}</p>
              {awaiting && !placed && <p className="mt-2 text-xs text-stone">{paymentInstructions(order)}</p>}
            </div>
          </div>
          {awaiting && <CancelOrderButton number={order.number} />}
        </aside>
      </div>
    </>
  );
}

export default function OrderPage({ params, searchParams }) {
  return (
    <section className="shell pb-32 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
      <Suspense fallback={<div className="skeleton h-[36rem]" />}>
        <Order params={params} searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
