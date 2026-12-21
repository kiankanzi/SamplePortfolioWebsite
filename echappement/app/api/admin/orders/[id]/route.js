import { db } from "@/lib/db";
import { handler, json, readJson, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { orderUpdateSchema } from "@/lib/validation";
import { restock, TRANSITIONS } from "@/services/orders";
import { logActivity } from "@/services/activity";
import { revalidateCatalog } from "@/services/revalidate";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/format";

export const PATCH = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "orders:write");
  const { id } = await params;
  const input = await readJson(request, orderUpdateSchema);

  const result = await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id } });
    if (!order) throw new HttpError(404, "Order not found.");
    const data = {};
    const events = [];
    let slugs = [];
    if (input.status && input.status !== order.status) {
      if (!TRANSITIONS[order.status].includes(input.status)) {
        throw new HttpError(409, `An order that is ${ORDER_STATUS_LABELS[order.status].toLowerCase()} can't move to ${ORDER_STATUS_LABELS[input.status].toLowerCase()}.`);
      }
      data.status = input.status;
      events.push({ status: input.status, message: `Status changed to ${ORDER_STATUS_LABELS[input.status].toLowerCase()}` });
      // Pieces return to stock when an order is cancelled, or refunded before it ships.
      const unshipped = ["PENDING_PAYMENT", "PAID", "PROCESSING"].includes(order.status);
      if (input.status === "CANCELLED" || (input.status === "REFUNDED" && unshipped)) slugs = await restock(tx, order.id);
      if (input.status === "REFUNDED") data.paymentStatus = "REFUNDED";
    }
    if (input.paymentStatus && input.paymentStatus !== order.paymentStatus && data.paymentStatus === undefined) {
      data.paymentStatus = input.paymentStatus;
      events.push({ status: null, message: `Payment marked ${PAYMENT_STATUS_LABELS[input.paymentStatus].toLowerCase()}` });
    }
    if (input.paymentReference !== undefined && input.paymentReference !== order.paymentReference) {
      data.paymentReference = input.paymentReference;
      if (input.paymentReference) events.push({ status: null, message: `Payment reference recorded: ${input.paymentReference}` });
    }
    if (input.note) events.push({ status: null, message: input.note });
    if (!events.length) throw new HttpError(422, "Nothing to update.");
    const changed = await tx.order.updateMany({ where: { id, status: order.status }, data });
    if (changed.count !== 1) throw new HttpError(409, "This order was changed by someone else. Reload and try again.");
    await tx.orderEvent.createMany({ data: events.map((e) => ({ ...e, orderId: id, actor: user.name })) });
    return { order, events, slugs };
  });

  await logActivity(user, "update", "order", id, `${result.order.number}: ${result.events.map((e) => e.message).join("; ")}`);
  if (result.slugs.length) revalidateCatalog({ productSlugs: result.slugs });
  return json({ ok: true });
});
