import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { getOrderForAdmin } from "@/services/admin";
import { TRANSITIONS } from "@/services/orders";
import { paymentLabel } from "@/services/payments";
import { formatDateTime, formatPriceExact } from "@/lib/format";
import { OrderBadge, PageHeader, PaymentBadge } from "@/features/admin/ui";
import { OrderControls } from "@/features/admin/order-controls";

export const metadata = { title: "Order" };
export const instant = false;

export default async function AdminOrderPage({ params }) {
  const user = await requireAdmin("orders:read");
  const { id } = await params;
  const order = await getOrderForAdmin(id);
  if (!order) notFound();
  const a = order.shippingAddress ?? {};
  return (
    <>
      <p className="mb-6 text-xs text-stone">
        <Link href="/admin/orders" className="link hover:text-ink">
          Orders
        </Link>
      </p>
      <PageHeader eyebrow={`Placed ${formatDateTime(order.createdAt)}${order.isDemo ? " · demo data" : ""}`} title={<span className="num font-sans text-3xl tracking-wide sm:text-4xl">{order.number}</span>}>
        <OrderBadge status={order.status} />
        <PaymentBadge status={order.paymentStatus} />
      </PageHeader>

      <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="grid content-start gap-12">
          <section>
            <h2 className="eyebrow mb-4 text-stone">Items</h2>
            <ul className="border-t border-line">
              {order.items.map((it) => (
                <li key={it.id} className="grid grid-cols-[4rem_1fr_auto] items-center gap-4 border-b border-line py-4">
                  <span className="relative aspect-[4/5] bg-linen">{it.imageUrl && <Image src={it.imageUrl} alt="" fill sizes="64px" className="object-contain" />}</span>
                  <span className="min-w-0">
                    <span className="block text-sm">
                      <span className="text-stone">{it.brandName}</span> {it.productName}
                    </span>
                    <span className="text-xs text-stone">
                      {it.sku} · {it.quantity} × {formatPriceExact(it.unitPriceCents, order.currency)}
                      {it.product && (
                        <>
                          {" · "}
                          <Link href={`/watches/${it.product.slug}`} className="link" target="_blank">
                            view in store
                          </Link>
                        </>
                      )}
                    </span>
                  </span>
                  <span className="num text-sm">{formatPriceExact(it.unitPriceCents * it.quantity, order.currency)}</span>
                </li>
              ))}
            </ul>
            <dl className="ml-auto mt-4 grid max-w-xs gap-2 text-sm">
              {[
                ["Subtotal", order.subtotalCents],
                ["Delivery", order.shippingCents],
                ["Tax", order.taxCents],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-stone">{k}</dt>
                  <dd className="num">{formatPriceExact(v, order.currency)}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-line pt-2">
                <dt>Total</dt>
                <dd className="num font-semibold">{formatPriceExact(order.totalCents, order.currency)}</dd>
              </div>
            </dl>
          </section>

          <section>
            <h2 className="eyebrow mb-4 text-stone">History</h2>
            <ol className="border-l border-line">
              {order.events.map((ev) => (
                <li key={ev.id} className="relative pb-5 pl-5 last:pb-0">
                  <span className="absolute -left-[3px] top-2 size-[5px] bg-brass" aria-hidden />
                  <p className="text-sm">{ev.message}</p>
                  <p className="mt-1 text-xs text-stone">
                    {ev.actor ?? "System"} · {formatDateTime(ev.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="grid content-start gap-10">
          {can(user, "orders:write") ? (
            <OrderControls
              order={{ id: order.id, status: order.status, paymentStatus: order.paymentStatus, paymentReference: order.paymentReference ?? "" }}
              next={TRANSITIONS[order.status]}
            />
          ) : null}
          <section className="grid gap-6 text-sm">
            <div>
              <h2 className="eyebrow text-stone">Client</h2>
              <p className="mt-3">{order.user?.name ?? "Guest"}</p>
              <a href={`mailto:${order.email}`} className="link text-ink-soft">
                {order.email}
              </a>
              {order.user?.phone && <p className="text-ink-soft">{order.user.phone}</p>}
            </div>
            <div>
              <h2 className="eyebrow text-stone">Deliver to</h2>
              <address className="mt-3 not-italic leading-relaxed text-ink-soft">
                {[a.name, a.line1, a.line2, `${a.postcode ?? ""} ${a.city ?? ""}`.trim(), a.country, a.phone].filter(Boolean).map((l, i) => (
                  <span key={i} className="block">
                    {l}
                  </span>
                ))}
              </address>
            </div>
            <div>
              <h2 className="eyebrow text-stone">Payment</h2>
              <p className="mt-3 text-ink-soft">{paymentLabel(order.paymentProvider)}</p>
              {order.paymentReference && <p className="num mt-1 text-xs text-stone">Ref. {order.paymentReference}</p>}
            </div>
            {order.notes && (
              <div>
                <h2 className="eyebrow text-stone">Client notes</h2>
                <p className="mt-3 whitespace-pre-line text-ink-soft">{order.notes}</p>
              </div>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
