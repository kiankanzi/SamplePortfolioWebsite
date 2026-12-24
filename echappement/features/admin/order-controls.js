"use client";

import { useRouter } from "next/navigation";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/format";
import { useSubmit } from "./use-submit";

const PAYMENT = ["UNPAID", "AUTHORIZED", "PAID", "FAILED", "REFUNDED"];

// Moves an order along its allowed path; the server enforces the same transitions.
export function OrderControls({ order, next }) {
  const router = useRouter();
  const { busy, error, message, submit } = useSubmit();

  async function onSubmit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const body = {
      ...(f.status ? { status: f.status } : {}),
      ...(f.paymentStatus !== order.paymentStatus ? { paymentStatus: f.paymentStatus } : {}),
      paymentReference: f.paymentReference,
      note: f.note,
    };
    if (await submit(`/api/admin/orders/${order.id}`, body, "PATCH", "Order updated.")) {
      e.target.reset?.();
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 rounded-tile border border-line p-5">
      <h2 className="eyebrow text-stone">Update</h2>
      <label className="grid gap-1 text-xs text-stone">
        Move to
        <select name="status" defaultValue="" className="input-box h-10 bg-paper text-sm text-ink" disabled={!next.length}>
          <option value="">{next.length ? "Keep current status" : "Final status"}</option>
          {next.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs text-stone">
        Payment
        <select name="paymentStatus" defaultValue={order.paymentStatus} className="input-box h-10 bg-paper text-sm text-ink">
          {PAYMENT.map((s) => (
            <option key={s} value={s}>
              {PAYMENT_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs text-stone">
        Payment reference
        <input name="paymentReference" defaultValue={order.paymentReference} maxLength={120} className="input-box h-10 text-sm" placeholder="Bank transfer or receipt number" />
      </label>
      <label className="grid gap-1 text-xs text-stone">
        Note for the history
        <textarea name="note" rows={3} maxLength={1000} className="input-box text-sm" placeholder="Visible to staff and the client" />
      </label>
      <p className="text-xs leading-relaxed text-stone">Cancelling, or refunding before shipping, returns the pieces to stock.</p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
        <p aria-live="polite" className={`text-sm ${error ? "text-danger" : "text-success"}`}>
          {error ?? message}
        </p>
      </div>
    </form>
  );
}
