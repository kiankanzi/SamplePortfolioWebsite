import Link from "next/link";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, AVAILABILITY_LABELS } from "@/lib/format";

// Small server-safe building blocks shared by the atelier screens.

export function PageHeader({ eyebrow, title, children, description }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow text-stone">{eyebrow}</p>}
        <h1 className="mt-3 font-display text-4xl leading-none sm:text-5xl">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-sm text-ink-soft">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </header>
  );
}

const TONES = {
  gold: "border-brass/50 text-brass",
  green: "border-success/50 text-success",
  red: "border-danger/50 text-danger",
  muted: "border-line-strong text-stone",
  ivory: "border-line-strong text-ink-soft",
};

export function Badge({ tone = "muted", children }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-[0.3125rem] border px-2 py-0.5 text-[0.68rem] uppercase tracking-[0.14em] ${TONES[tone]}`}>{children}</span>;
}

const ORDER_TONES = { PENDING_PAYMENT: "gold", PAID: "green", PROCESSING: "ivory", SHIPPED: "ivory", DELIVERED: "green", CANCELLED: "muted", REFUNDED: "red" };
const PAYMENT_TONES = { UNPAID: "gold", AUTHORIZED: "ivory", PAID: "green", FAILED: "red", REFUNDED: "red" };
const AVAIL_TONES = { IN_STOCK: "green", LOW_STOCK: "gold", ON_REQUEST: "ivory", SOLD_OUT: "red" };
const STATUS_TONES = { PUBLISHED: "green", DRAFT: "gold", ARCHIVED: "muted", ACTIVE: "green", SUSPENDED: "red" };

export const OrderBadge = ({ status }) => <Badge tone={ORDER_TONES[status]}>{ORDER_STATUS_LABELS[status]}</Badge>;
export const PaymentBadge = ({ status }) => <Badge tone={PAYMENT_TONES[status]}>{PAYMENT_STATUS_LABELS[status]}</Badge>;
export const AvailabilityBadge = ({ value }) => <Badge tone={AVAIL_TONES[value]}>{AVAILABILITY_LABELS[value]}</Badge>;
export const StatusBadge = ({ value }) => <Badge tone={STATUS_TONES[value] ?? "muted"}>{value.toLowerCase()}</Badge>;

export function Table({ children, className = "" }) {
  return (
    <div className={`overflow-x-auto rounded-tile border border-line ${className}`}>
      <table className="w-full min-w-[44rem] border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className = "" }) {
  return <th scope="col" className={`border-b border-line bg-linen px-4 py-3 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-stone ${className}`}>{children}</th>;
}

export function Td({ children, className = "" }) {
  return <td className={`border-b border-line px-4 py-3 align-middle ${className}`}>{children}</td>;
}

export function Empty({ children }) {
  return <p className="rounded-tile border border-dashed border-line-strong px-6 py-14 text-center text-sm text-stone">{children}</p>;
}

// GET form filters: work without JavaScript, keep state in the URL.
export function FilterBar({ children, action }) {
  return (
    <form action={action} method="get" className="mb-6 flex flex-wrap items-end gap-3">
      {children}
      <button type="submit" className="btn btn-outline btn-sm">
        Apply
      </button>
    </form>
  );
}

export function Pager({ page, pages, total, href }) {
  if (pages <= 1) return <p className="mt-4 text-xs text-stone">{total} in total</p>;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4 text-sm">
      <p className="text-xs text-stone">
        Page {page} of {pages} · {total} in total
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className="btn btn-outline btn-sm">
            Previous
          </Link>
        ) : null}
        {page < pages ? (
          <Link href={href(page + 1)} className="btn btn-outline btn-sm">
            Next
          </Link>
        ) : null}
      </div>
    </nav>
  );
}

// Builds "?a=1&b=2" from an object, dropping empty values.
export function qs(params) {
  const s = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")).toString();
  return s ? `?${s}` : "";
}

export const selectClass = "input-box h-10 !w-auto bg-paper px-3 text-sm text-ink";
export const inputClass = "input-box h-10 text-sm";
