import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { getDashboard } from "@/services/admin";
import { AVAILABILITY_LABELS, formatDateTime } from "@/lib/format";
import { Badge, Empty, OrderBadge, PageHeader, PaymentBadge, Table, Td, Th } from "@/features/admin/ui";
import { MessageToggle } from "@/features/admin/message-toggle";

export const metadata = { title: "Dashboard" };
export const instant = false;

const compactMoney = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function Tile({ label, value, note, href, className = "md:col-span-2 xl:col-span-1" }) {
  const body = (
    <>
      <p className="text-xs text-stone">{label}</p>
      <p className="mt-3 font-sans text-3xl font-semibold tracking-tight text-ink sm:text-[2.1rem]">{value}</p>
      {note && <p className="mt-2 text-xs text-ink-soft">{note}</p>}
    </>
  );
  return (
    <li className={`bg-paper ${className}`}>
      {href ? (
        <Link href={href} className="block h-full p-5 transition-colors hover:bg-linen sm:p-6">
          {body}
        </Link>
      ) : (
        <div className="h-full p-5 sm:p-6">{body}</div>
      )}
    </li>
  );
}

function Section({ title, link, children, className = "" }) {
  return (
    <section className={className}>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="eyebrow text-stone">{title}</h2>
        {link && (
          <Link href={link.href} className="link text-xs text-ink-soft hover:text-ink">
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export default async function Dashboard() {
  const user = await requireAdmin();
  const d = await getDashboard();
  return (
    <>
      <PageHeader eyebrow="Atelier" title={`Good day, ${user.name.split(" ")[0]}.`} description="The boutique at a glance: the last 30 days of orders, what needs your attention, and what the team has changed." />

      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-tile border border-line bg-line md:grid-cols-6 xl:grid-cols-5" aria-label="Key figures">
        <Tile label="Paid revenue, last 30 days" value={compactMoney.format(d.revenueCents / 100)} note={`${d.paidOrders} paid ${d.paidOrders === 1 ? "order" : "orders"}`} />
        <Tile label="Orders, last 30 days" value={compact.format(d.orders30)} href="/admin/orders" />
        <Tile label="Awaiting payment" value={compact.format(d.awaiting)} note={d.awaiting ? "Advisor follow-up needed" : "All settled"} href="/admin/orders?status=PENDING_PAYMENT" />
        <Tile label="Clients" value={compact.format(d.customers)} href="/admin/users?role=CUSTOMER" className="md:col-span-3 xl:col-span-1" />
        <Tile label="Unanswered messages" value={compact.format(d.messages)} href="/admin/messages" className="col-span-2 md:col-span-3 xl:col-span-1" />
      </ul>

      <div className="mt-12 grid gap-12 xl:grid-cols-3 [&>*]:min-w-0">
        <Section title="Recent orders" link={{ href: "/admin/orders", label: "All orders" }} className="xl:col-span-2">
          {d.recentOrders.length ? (
            <Table>
              <thead>
                <tr>
                  <Th>Order</Th>
                  <Th>Client</Th>
                  <Th>Status</Th>
                  <Th>Payment</Th>
                  <Th className="text-right">Total</Th>
                </tr>
              </thead>
              <tbody>
                {d.recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-linen">
                    <Td>
                      <Link href={`/admin/orders/${o.id}`} className="num link whitespace-nowrap">
                        {o.number}
                      </Link>
                      <span className="mt-1 block text-xs text-stone">{formatDateTime(o.createdAt)}</span>
                    </Td>
                    <Td className="max-w-56 truncate text-ink-soft">
                      {o.email}
                      {o.isDemo && <span className="ml-2 text-xs text-stone">demo</span>}
                    </Td>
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
            <Empty>No orders yet.</Empty>
          )}
        </Section>

        <Section title="Stock to watch" link={{ href: "/admin/products", label: "Products" }}>
          {d.lowStock.length ? (
            <ul className="border-t border-line">
              {d.lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 border-b border-line py-3 text-sm">
                  <Link href={`/admin/products/${p.id}`} className="min-w-0 truncate hover:text-brass">
                    <span className="text-stone">{p.brand.name}</span> {p.name}
                  </Link>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="num text-xs text-ink-soft">{p.stock} left</span>
                    <Badge tone={p.stock === 0 ? "red" : "gold"}>{AVAILABILITY_LABELS[p.availability]}</Badge>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Every published reference has more than two pieces.</Empty>
          )}
        </Section>

        <Section title="Messages" link={{ href: "/admin/messages", label: "All messages" }} className="xl:col-span-2">
          {d.unhandled.length ? (
            <ul className="border-t border-line">
              {d.unhandled.map((m) => (
                <li key={m.id} className="grid gap-2 border-b border-line py-4 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-6">
                  <div className="min-w-0">
                    <p className="text-sm">
                      {m.subject} <span className="text-stone">· {m.name}</span>
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{m.message}</p>
                    <p className="mt-2 text-xs text-stone">
                      <a href={`mailto:${m.email}`} className="link">
                        {m.email}
                      </a>{" "}
                      · {formatDateTime(m.createdAt)}
                    </p>
                  </div>
                  <MessageToggle id={m.id} handled={m.handled} />
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No messages waiting.</Empty>
          )}
        </Section>

        <Section title="Activity">
          {d.activity.length ? (
            <ol className="border-l border-line">
              {d.activity.map((a) => (
                <li key={a.id} className="relative pb-5 pl-5 last:pb-0">
                  <span className="absolute -left-[3px] top-2 size-[5px] bg-brass" aria-hidden />
                  <p className="text-sm">{a.summary}</p>
                  <p className="mt-1 text-xs text-stone">
                    {a.actor?.name ?? "System"} · {formatDateTime(a.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <Empty>Changes made in the atelier will be listed here.</Empty>
          )}
        </Section>
      </div>
    </>
  );
}
