import { handler, json, assertSameOrigin } from "@/lib/http";
import { destroySession } from "@/lib/auth/session";

export const POST = handler(async (request) => {
  assertSameOrigin(request);
  await destroySession();
  return json({ ok: true });
});
