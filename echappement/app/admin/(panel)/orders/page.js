import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { listOrders } from "@/services/admin";
import { ORDER_STATUSES } from "@/lib/validation";
import { ORDER_STATUS_LABELS, formatDateTime } from "@/lib/format";
import { Empty, FilterBar, OrderBadge, PageHeader, Pager, PaymentBadge, Table, Td, Th, inputClass, qs, selectClass } from "@/features/admin/ui";

export const metadata = { title: "Orders" };
export const instant = false;

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default async function OrdersPage({ searchParams }) {
  await requireAdmin("orders:read");
  const sp = await searchParams;
  const q = String(sp.q ?? "").slice(0, 100);
  const status = ORDER_STATUSES.includes(sp.status) ? sp.status : "";
  const data = await listOrders({ q, status, page: sp.page });
  return (
    <>
      <PageHeader eyebrow="Boutique" title="Orders" description="Every reservation, from placement to delivery. Payment is confirmed here by an advisor; nothing is marked paid automatically." />
      <FilterBar>
        <label className="grid gap-1 text-xs text-muted">
          Search
          <input name="q" defaultValue={q} placeholder="Order number or email" className={`${inputClass} w-64`} />
        </label>
        <label className="grid gap-1 text-xs text-muted">
          Status
          <select name="status" defaultValue={status} className={selectClass}>
            <option value="">Any status</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ORDER_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      </FilterBar>
      {data.rows.length ? (
        <Table>
          <thead>
            <tr>
              <Th>Order</Th>
              <Th>Placed</Th>
              <Th>Client</Th>
              <Th>Items</Th>
              <Th>Status</Th>
              <Th>Payment</Th>
              <Th className="text-right">Total</Th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((o) => (
              <tr key={o.id} className="hover:bg-surface">
                <Td>
                  <Link href={`/admin/orders/${o.id}`} className="num link whitespace-nowrap">
                    {o.number}
                  </Link>
                </Td>
                <Td className="whitespace-nowrap text-xs text-ivory-dim">{formatDateTime(o.createdAt)}</Td>
                <Td className="max-w-56 truncate text-ivory-dim">
                  {o.email}
                  {o.isDemo && <span className="ml-2 text-xs text-muted">demo</span>}
                </Td>
                <Td className="num">{o._count.items}</Td>
                <Td>
                  <OrderBadge status={o.status} />
                </Td>
                <Td>
                  <PaymentBadge status={o.paymentStatus} />
                </Td>
                <Td className="num text-right">{money.format(o.totalCents / 100)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No orders match.</Empty>
      )}
      <Pager {...data} href={(page) => `/admin/orders${qs({ q, status, page })}`} />
    </>
  );
}
