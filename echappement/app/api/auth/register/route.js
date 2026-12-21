import { headers } from "next/headers";
import { db } from "@/lib/db";
import { handler, json, readJson, assertSameOrigin, clientIp, HttpError } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validation";
import { mergeVisitorIntoUser } from "@/services/shop";

export const POST = handler(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit("register", await clientIp(), { limit: 6, windowSec: 3600 });
  const { name, email, password } = await readJson(request, registerSchema);
  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw new HttpError(409, "An account already exists for this email. Sign in instead.", { fields: { email: "Already registered." } });
  const user = await db.user.create({ data: { name, email, passwordHash: await hashPassword(password), lastLoginAt: new Date() } });
  await createSession(user.id, (await headers()).get("user-agent"));
  await mergeVisitorIntoUser(user.id);
  return json({ ok: true }, { status: 201 });
});
