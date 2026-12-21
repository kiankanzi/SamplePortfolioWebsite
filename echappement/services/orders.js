import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
import { getSettings } from "@/services/settings";
import { getPaymentProvider } from "@/services/payments";
import { isPurchasable, MAX_PER_ITEM } from "@/services/shop";

const LOW_STOCK_AT = 2;

// Availability that follows stock, for references sold online.
export function availabilityFor(stock, current) {
  if (current === "ON_REQUEST") return current;
  if (stock <= 0) return "SOLD_OUT";
  if (stock <= LOW_STOCK_AT) return "LOW_STOCK";
  return "IN_STOCK";
}

function orderNumber() {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `ECH-${date}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export function computeTotals(subtotalCents, settings) {
  const shippingCents =
    settings.freeShippingThresholdCents > 0 && subtotalCents >= settings.freeShippingThresholdCents ? 0 : settings.shippingFlatCents;
  const taxCents = Math.round((subtotalCents * (settings.taxRatePercent || 0)) / 100);
  return { subtotalCents, shippingCents, taxCents, totalCents: subtotalCents + shippingCents + taxCents };
}

/*
  Turns the signed-in client's cart into an order. Stock is reserved inside one transaction
  with a conditional decrement, so two clients can never buy the last piece twice.
  The order starts as PENDING_PAYMENT / UNPAID; nothing here marks it paid.
*/
export async function placeOrder(user, { address, notes }) {
  const settings = await getSettings();
  const provider = getPaymentProvider();

  const order = await db.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, sku: true, slug: true, priceCents: true, stock: true, availability: true, status: true, mainImage: true, brand: { select: { name: true } } },
            },
          },
        },
      },
    });
    const items = cart?.items ?? [];
    if (!items.length) throw new HttpError(409, "Your selection is empty.");

    const lines = [];
    for (const item of items) {
      const p = item.product;
      if (!isPurchasable(p)) throw new HttpError(409, `${p.brand.name} ${p.name} is no longer available online. Remove it to continue.`);
      const quantity = Math.min(item.quantity, MAX_PER_ITEM);
      const updated = await tx.product.updateMany({
        where: { id: p.id, status: "PUBLISHED", stock: { gte: quantity }, availability: { in: ["IN_STOCK", "LOW_STOCK"] } },
        data: { stock: { decrement: quantity }, soldCount: { increment: quantity } },
      });
      if (updated.count !== 1) throw new HttpError(409, `Only ${p.stock} of ${p.brand.name} ${p.name} remain. Please adjust the quantity.`);
      const remaining = p.stock - quantity;
      const availability = availabilityFor(remaining, p.availability);
      if (availability !== p.availability) await tx.product.update({ where: { id: p.id }, data: { availability } });
      lines.push({ p, quantity });
    }

    const subtotal = lines.reduce((sum, l) => sum + l.p.priceCents * l.quantity, 0);
    const totals = computeTotals(subtotal, settings);
    const created = await tx.order.create({
      data: {
        number: orderNumber(),
        userId: user.id,
        email: user.email,
        status: "PENDING_PAYMENT",
        paymentStatus: "UNPAID",
        paymentProvider: provider.id,
        currency: settings.currency,
        ...totals,
        shippingAddress: address,
        notes,
        items: {
          create: lines.map(({ p, quantity }) => ({
            productId: p.id,
            productName: p.name,
            brandName: p.brand.name,
            sku: p.sku,
            imageUrl: p.mainImage ?? "",
            unitPriceCents: p.priceCents,
            quantity,
          })),
        },
        events: { create: { status: "PENDING_PAYMENT", message: "Order placed, awaiting payment", actor: "customer" } },
      },
    });
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return { ...created, slugs: lines.map((l) => l.p.slug) };
  });

  const next = await provider.start(order);
  return { order, next };
}

// Put reserved pieces back on sale, e.g. when an order is cancelled.
export async function restock(tx, orderId) {
  const items = await tx.orderItem.findMany({ where: { orderId, productId: { not: null } }, select: { productId: true, quantity: true } });
  const slugs = [];
  for (const item of items) {
    const p = await tx.product.update({
      where: { id: item.productId },
      data: { stock: { increment: item.quantity }, soldCount: { decrement: item.quantity } },
      select: { stock: true, availability: true, slug: true, id: true },
    });
    const availability = p.availability === "SOLD_OUT" || p.availability === "LOW_STOCK" ? availabilityFor(p.stock, p.availability) : p.availability;
    if (availability !== p.availability) await tx.product.update({ where: { id: p.id }, data: { availability } });
    slugs.push(p.slug);
  }
  return slugs;
}

// Which status changes are allowed, so the admin can't jump an order into a nonsensical state.
export const TRANSITIONS = {
  PENDING_PAYMENT: ["PAID", "CANCELLED"],
  PAID: ["PROCESSING", "REFUNDED", "CANCELLED"],
  PROCESSING: ["SHIPPED", "REFUNDED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "REFUNDED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};

export async function getUserOrders(userId) {
  return db.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      number: true,
      status: true,
      paymentStatus: true,
      totalCents: true,
      currency: true,
      createdAt: true,
      items: { select: { productName: true, brandName: true, imageUrl: true, quantity: true } },
    },
  });
}

export async function getUserOrder(userId, number) {
  return db.order.findFirst({
    where: { userId, number },
    include: { items: true, events: { orderBy: { createdAt: "asc" } } },
  });
}
