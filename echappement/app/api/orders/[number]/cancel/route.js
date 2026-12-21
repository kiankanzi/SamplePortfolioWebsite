import { db } from "@/lib/db";
import { handler, json, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { restock } from "@/services/orders";
import { revalidateCatalog } from "@/services/revalidate";

// Clients may cancel their own order while it is still awaiting payment.
export const POST = handler(async (request, { params }) => {
  const user = await authorizeMutation(request);
  const { number } = await params;
  const slugs = await db.$transaction(async (tx) => {
    const order = await tx.order.findFirst({ where: { number, userId: user.id }, select: { id: true, status: true } });
    if (!order) throw new HttpError(404, "Order not found.");
    if (order.status !== "PENDING_PAYMENT") throw new HttpError(409, "This order can no longer be cancelled online. Please contact the concierge.");
    const changed = await tx.order.updateMany({ where: { id: order.id, status: "PENDING_PAYMENT" }, data: { status: "CANCELLED" } });
    if (changed.count !== 1) throw new HttpError(409, "This order has just changed. Please reload.");
    await tx.orderEvent.create({ data: { orderId: order.id, status: "CANCELLED", message: "Cancelled by the client", actor: "customer" } });
    return restock(tx, order.id);
  });
  revalidateCatalog({ productSlugs: slugs });
  return json({ ok: true });
});
