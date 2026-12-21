import { handler, json, readJson } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { enforceRateLimit } from "@/lib/rate-limit";
import { checkoutSchema } from "@/lib/validation";
import { placeOrder } from "@/services/orders";
import { revalidateCatalog } from "@/services/revalidate";

export const POST = handler(async (request) => {
  const user = await authorizeMutation(request);
  await enforceRateLimit("checkout", user.id, { limit: 10, windowSec: 3600 });
  const { address, notes } = await readJson(request, checkoutSchema);
  const { order, next } = await placeOrder(user, { address, notes });
  revalidateCatalog({ productSlugs: order.slugs });
  return json({ number: order.number, next }, { status: 201 });
});
