import { formatPriceExact } from "@/lib/format";

// Subtotal, delivery, tax and total, as computed on the server.
export function OrderSummary({ totals, currency = "USD", children }) {
  const rows = [
    ["Subtotal", formatPriceExact(totals.subtotalCents, currency)],
    ["Insured delivery", totals.shippingCents ? formatPriceExact(totals.shippingCents, currency) : "Complimentary"],
    ...(totals.taxCents ? [["Tax", formatPriceExact(totals.taxCents, currency)]] : []),
  ];
  return (
    <div className="rounded-panel border border-line bg-field p-6 shadow-soft sm:p-8">
      <h2 className="font-display text-xl font-medium">Order summary</h2>
      <dl className="mt-6 grid gap-3 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6">
            <dt className="text-ink-soft">{k}</dt>
            <dd className="num">{v}</dd>
          </div>
        ))}
        <div className="mt-3 flex items-baseline justify-between gap-6 border-t border-line pt-5">
          <dt>Total</dt>
          <dd className="num font-display text-2xl font-medium">{formatPriceExact(totals.totalCents, currency)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm text-stone">Demonstration prices. No payment is taken online.</p>
      {children}
    </div>
  );
}
