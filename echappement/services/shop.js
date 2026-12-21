import "server-only";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { getCurrentUser, cookieSecure } from "@/lib/auth/session";
import { HttpError } from "@/lib/http";

/*
  Carts and wishlists. A guest is identified by a random visitor token in an HttpOnly cookie;
  a signed-in client by their user id. Signing in folds the guest's cart and wishlist into the
  account (mergeVisitorIntoUser), so nothing chosen before sign-in is lost.
*/
export const VISITOR_COOKIE = "ech_visitor";
export const MAX_PER_ITEM = 3;

export function isPurchasable(product) {
  return product.status === "PUBLISHED" && product.stock > 0 && (product.availability === "IN_STOCK" || product.availability === "LOW_STOCK");
}

async function visitorToken({ create = false } = {}) {
  const jar = await cookies();
  let token = jar.get(VISITOR_COOKIE)?.value;
  if (token && !/^[A-Za-z0-9_-]{20,64}$/.test(token)) token = undefined;
  if (!token && create) {
    token = randomBytes(24).toString("base64url");
    jar.set(VISITOR_COOKIE, token, { httpOnly: true, secure: cookieSecure(), sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 180 });
  }
  return token;
}

// The owner of the current cart/wishlist: the signed-in user, else the visitor token.
async function owner({ create = false } = {}) {
  const user = await getCurrentUser();
  if (user) return { user, where: { userId: user.id } };
  const token = await visitorToken({ create });
  return { user: null, where: token ? { token } : null };
}

async function findOrCreate(model, { create }) {
  const { user, where } = await owner({ create });
  if (!where) return null;
  const existing = await db[model].findUnique({ where });
  if (existing || !create) return existing;
  const token = user ? randomBytes(24).toString("base64url") : where.token;
  return db[model].upsert({ where, update: {}, create: { token, userId: user?.id ?? null } });
}

const CART_PRODUCT = {
  id: true,
  slug: true,
  name: true,
  reference: true,
  priceCents: true,
  currency: true,
  mainImage: true,
  stock: true,
  availability: true,
  status: true,
  isDemo: true,
  caseDiameterMm: true,
  caseMaterial: true,
  brand: { select: { name: true, slug: true } },
};

export async function getCart() {
  const cart = await findOrCreate("cart", { create: false });
  if (!cart) return { items: [], count: 0, subtotalCents: 0 };
  const items = await db.cartItem.findMany({
    where: { cartId: cart.id },
    orderBy: { addedAt: "asc" },
    select: { quantity: true, product: { select: CART_PRODUCT } },
  });
  const lines = items.map(({ quantity, product }) => {
    const available = isPurchasable(product);
    const qty = Math.min(quantity, Math.max(product.stock, 0), MAX_PER_ITEM);
    return { product, quantity: qty, available, lineCents: available ? qty * product.priceCents : 0 };
  });
  return {
    items: lines,
    count: lines.reduce((n, l) => n + (l.available ? l.quantity : 0), 0),
    subtotalCents: lines.reduce((n, l) => n + l.lineCents, 0),
  };
}

async function loadPurchasable(productId) {
  const product = await db.product.findUnique({ where: { id: productId }, select: { id: true, stock: true, availability: true, status: true, name: true } });
  if (!product || product.status !== "PUBLISHED") throw new HttpError(404, "This watch is no longer available.");
  if (!isPurchasable(product)) throw new HttpError(409, `${product.name} can't be reserved online. Please contact a client advisor.`);
  return product;
}

export async function addToCart(productId, quantity = 1) {
  const product = await loadPurchasable(productId);
  const cart = await findOrCreate("cart", { create: true });
  const existing = await db.cartItem.findUnique({ where: { cartId_productId: { cartId: cart.id, productId } } });
  const limit = Math.min(product.stock, MAX_PER_ITEM);
  const next = Math.min((existing?.quantity ?? 0) + quantity, limit);
  if (existing && existing.quantity >= limit) {
    throw new HttpError(409, limit === MAX_PER_ITEM ? `A maximum of ${MAX_PER_ITEM} per reference can be reserved online.` : "No further pieces are available.");
  }
  await db.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    update: { quantity: next },
    create: { cartId: cart.id, productId, quantity: next },
  });
  return getCart();
}

export async function setCartQuantity(productId, quantity) {
  const cart = await findOrCreate("cart", { create: false });
  if (!cart) return getCart();
  if (quantity <= 0) {
    await db.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
    return getCart();
  }
  const product = await loadPurchasable(productId);
  const next = Math.min(quantity, product.stock, MAX_PER_ITEM);
  await db.cartItem.updateMany({ where: { cartId: cart.id, productId }, data: { quantity: next } });
  return getCart();
}

export async function clearCart(cartOwnerWhere) {
  const cart = await db.cart.findUnique({ where: cartOwnerWhere });
  if (cart) await db.cartItem.deleteMany({ where: { cartId: cart.id } });
}

export async function getWishlistIds() {
  const list = await findOrCreate("wishlist", { create: false });
  if (!list) return [];
  const rows = await db.wishlistItem.findMany({ where: { wishlistId: list.id }, select: { productId: true } });
  return rows.map((r) => r.productId);
}

export async function getWishlist() {
  const list = await findOrCreate("wishlist", { create: false });
  if (!list) return [];
  const rows = await db.wishlistItem.findMany({
    where: { wishlistId: list.id, product: { status: "PUBLISHED" } },
    orderBy: { addedAt: "desc" },
    select: { addedAt: true, product: { select: { ...CART_PRODUCT, movementType: true, images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true, alt: true } } } } },
  });
  return rows.map((r) => ({ ...r.product, addedAt: r.addedAt }));
}

export async function toggleWishlist(productId) {
  const product = await db.product.findUnique({ where: { id: productId }, select: { id: true, status: true } });
  if (!product || product.status !== "PUBLISHED") throw new HttpError(404, "This watch is no longer available.");
  const list = await findOrCreate("wishlist", { create: true });
  const key = { wishlistId_productId: { wishlistId: list.id, productId } };
  const existing = await db.wishlistItem.findUnique({ where: key });
  if (existing) await db.wishlistItem.delete({ where: key });
  else await db.wishlistItem.create({ data: { wishlistId: list.id, productId } });
  return { saved: !existing, ids: await getWishlistIds() };
}

// After sign-in: move the guest's choices into the account, then forget the guest records.
export async function mergeVisitorIntoUser(userId) {
  const token = await visitorToken();
  if (!token) return;
  const [guestCart, guestList] = await Promise.all([
    db.cart.findUnique({ where: { token }, include: { items: true } }),
    db.wishlist.findUnique({ where: { token }, include: { items: true } }),
  ]);
  if (guestCart && guestCart.userId !== userId && guestCart.items.length) {
    const cart = await db.cart.upsert({ where: { userId }, update: {}, create: { userId, token: randomBytes(24).toString("base64url") } });
    for (const item of guestCart.items) {
      const product = await db.product.findUnique({ where: { id: item.productId }, select: { stock: true } });
      const cap = Math.min(product?.stock ?? 0, MAX_PER_ITEM);
      if (cap <= 0) continue;
      const current = await db.cartItem.findUnique({ where: { cartId_productId: { cartId: cart.id, productId: item.productId } } });
      const quantity = Math.min((current?.quantity ?? 0) + item.quantity, cap);
      await db.cartItem.upsert({
        where: { cartId_productId: { cartId: cart.id, productId: item.productId } },
        update: { quantity },
        create: { cartId: cart.id, productId: item.productId, quantity },
      });
    }
  }
  if (guestList && guestList.userId !== userId && guestList.items.length) {
    const list = await db.wishlist.upsert({ where: { userId }, update: {}, create: { userId, token: randomBytes(24).toString("base64url") } });
    await db.wishlistItem.createMany({
      data: guestList.items.map((i) => ({ wishlistId: list.id, productId: i.productId })),
      skipDuplicates: true,
    });
  }
  await db.cart.deleteMany({ where: { token, userId: null } });
  await db.wishlist.deleteMany({ where: { token, userId: null } });
}

// Everything the header and product cards need about the current visitor, in one read.
export async function getShopState() {
  const [user, cart, wishlist] = await Promise.all([getCurrentUser(), getCart(), getWishlistIds()]);
  return {
    user: user ? { name: user.name, email: user.email, role: user.role } : null,
    cartCount: cart.count,
    wishlist,
  };
}
