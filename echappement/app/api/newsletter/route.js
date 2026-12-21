import { db } from "@/lib/db";
import { handler, json, readJson, assertSameOrigin, clientIp } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { newsletterSchema } from "@/lib/validation";

export const POST = handler(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit("newsletter", await clientIp(), { limit: 5, windowSec: 3600 });
  const { email } = await readJson(request, newsletterSchema);
  // Same answer whether or not the address was already subscribed.
  await db.newsletterSubscriber.upsert({ where: { email }, update: {}, create: { email } });
  return json({ ok: true });
});
