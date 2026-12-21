import "server-only";
import { io } from "next/cache";
import { db } from "@/lib/db";

/*
  Read side of the atelier dashboard. Never cached: staff must see the live state.
  Callers have already checked the session and permission (lib/auth/guards.js).
*/
export const ADMIN_PAGE_SIZE = 25;

const page = (n) => Math.max(1, Math.min(10_000, Number.parseInt(n, 10) || 1));
const like = (q) => ({ contains: q, mode: "insensitive" });

export async function getDashboard() {
  await io();
  const since = new Date(Date.now() - 30 * 864e5);
  const [revenue, orders30, awaiting, customers, lowStock, messages, recentOrders, activity, unhandled, topSellers] = await Promise.all([
    db.order.aggregate({ where: { paymentStatus: "PAID", createdAt: { gte: since } }, _sum: { totalCents: true }, _count: true }),
    db.order.count({ where: { createdAt: { gte: since } } }),
    db.order.count({ where: { status: "PENDING_PAYMENT" } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.product.findMany({
      where: { status: "PUBLISHED", availability: { in: ["IN_STOCK", "LOW_STOCK", "SOLD_OUT"] }, stock: { lte: 2 } },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
      take: 8,
      select: { id: true, name: true, stock: true, availability: true, brand: { select: { name: true } } },
    }),
    db.contactMessage.count({ where: { handled: false } }),
    db.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, number: true, email: true, status: true, paymentStatus: true, totalCents: true, currency: true, createdAt: true, isDemo: true },
    }),
    db.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 12, select: { id: true, summary: true, entity: true, createdAt: true, actor: { select: { name: true } } } }),
    db.contactMessage.findMany({ where: { handled: false }, orderBy: { createdAt: "desc" }, take: 5 }),
    db.product.findMany({ orderBy: { soldCount: "desc" }, take: 5, select: { id: true, name: true, soldCount: true, brand: { select: { name: true } } } }),
  ]);
  return {
    revenueCents: revenue._sum.totalCents ?? 0,
    paidOrders: revenue._count,
    orders30,
    awaiting,
    customers,
    lowStock,
    messages,
    recentOrders,
    activity,
    unhandled,
    topSellers,
  };
}

export async function listProducts({ q = "", brand = "", status = "", page: p } = {}) {
  const where = {
    ...(q ? { OR: [{ name: like(q) }, { reference: like(q) }, { sku: like(q) }] } : {}),
    ...(brand ? { brand: { slug: brand } } : {}),
    ...(status ? { status } : {}),
  };
  const current = page(p);
  const [rows, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }],
      skip: (current - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: {
        id: true, name: true, slug: true, sku: true, reference: true, priceCents: true, currency: true, stock: true,
        availability: true, status: true, featured: true, mainImage: true, updatedAt: true, isDemo: true,
        brand: { select: { name: true } },
      },
    }),
    db.product.count({ where }),
  ]);
  return { rows, total, page: current, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export async function getProductForEdit(id) {
  const p = await db.product.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: "asc" } }, categories: { select: { id: true } } },
  });
  if (!p) return null;
  return {
    ...p,
    categoryIds: p.categories.map((c) => c.id),
    gallery: p.images.map((i) => ({ url: i.url, alt: i.alt })),
  };
}

export async function getEditorOptions() {
  const [brands, categories, models] = await Promise.all([
    db.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.model3D.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, url: true, partMap: true } }),
  ]);
  return { brands, categories, models };
}

export async function listBrands() {
  return db.brand.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
}

export async function listCategories() {
  return db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
}

export async function listOrders({ q = "", status = "", page: p } = {}) {
  const where = {
    ...(status ? { status } : {}),
    ...(q ? { OR: [{ number: like(q) }, { email: like(q) }] } : {}),
  };
  const current = page(p);
  const [rows, total] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (current - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: {
        id: true, number: true, email: true, status: true, paymentStatus: true, totalCents: true, currency: true, createdAt: true, isDemo: true,
        _count: { select: { items: true } },
      },
    }),
    db.order.count({ where }),
  ]);
  return { rows, total, page: current, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export async function getOrderForAdmin(id) {
  return db.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: { select: { slug: true } } } },
      events: { orderBy: { createdAt: "asc" } },
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });
}

export async function listUsers({ q = "", role = "", page: p } = {}) {
  const where = {
    ...(role ? { role } : {}),
    ...(q ? { OR: [{ name: like(q) }, { email: like(q) }] } : {}),
  };
  const current = page(p);
  const [rows, total] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (current - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true, lastLoginAt: true, isDemo: true, _count: { select: { orders: true } } },
    }),
    db.user.count({ where }),
  ]);
  return { rows, total, page: current, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export async function listMedia({ kind = "", page: p } = {}) {
  const where = { status: "READY", ...(kind ? { kind } : {}) };
  const current = page(p);
  const [rows, total] = await Promise.all([
    db.media.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (current - 1) * 48,
      take: 48,
      select: { id: true, kind: true, filename: true, mimeType: true, size: true, alt: true, createdAt: true, uploadedBy: { select: { name: true } } },
    }),
    db.media.count({ where }),
  ]);
  return { rows, total, page: current, pages: Math.max(1, Math.ceil(total / 48)) };
}

export async function listModels() {
  return db.model3D.findMany({
    orderBy: { createdAt: "desc" },
    include: { products: { select: { id: true, name: true, brand: { select: { name: true } } } }, media: { select: { filename: true } } },
  });
}

export async function getProductPicker() {
  return db.product.findMany({
    orderBy: [{ brand: { sortOrder: "asc" } }, { name: "asc" }],
    select: { id: true, name: true, brand: { select: { name: true } } },
  });
}

export async function listMessages() {
  return db.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 100 });
}
