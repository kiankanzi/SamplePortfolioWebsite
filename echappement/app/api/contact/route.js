import { db } from "@/lib/db";
import { handler, json, readJson, assertSameOrigin, clientIp } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation";

export const POST = handler(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit("contact", await clientIp(), { limit: 5, windowSec: 3600 });
  const data = await readJson(request, contactSchema);
  await db.contactMessage.create({ data });
  return json({ ok: true }, { status: 201 });
});
