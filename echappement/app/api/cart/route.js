import { handler, json, readJson, assertSameOrigin, clientIp } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { cartAddSchema, cartSetSchema } from "@/lib/validation";
import { addToCart, getCart, setCartQuantity } from "@/services/shop";

const summary = (cart) => ({
  count: cart.count,
  subtotalCents: cart.subtotalCents,
  items: cart.items.map((l) => ({ productId: l.product.id, quantity: l.quantity, available: l.available })),
});

export const GET = handler(async () => json(summary(await getCart())));

export const POST = handler(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit("cart", await clientIp(), { limit: 120, windowSec: 600 });
  const { productId, quantity } = await readJson(request, cartAddSchema);
  return json(summary(await addToCart(productId, quantity)));
});

export const PATCH = handler(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit("cart", await clientIp(), { limit: 120, windowSec: 600 });
  const { productId, quantity } = await readJson(request, cartSetSchema);
  return json(summary(await setCartQuantity(productId, quantity)));
});
