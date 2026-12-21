import { handler, json, readJson, assertSameOrigin, clientIp } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { wishlistSchema } from "@/lib/validation";
import { getWishlistIds, toggleWishlist } from "@/services/shop";

export const GET = handler(async () => json({ ids: await getWishlistIds() }));

export const POST = handler(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit("wishlist", await clientIp(), { limit: 120, windowSec: 600 });
  const { productId } = await readJson(request, wishlistSchema);
  return json(await toggleWishlist(productId));
});
