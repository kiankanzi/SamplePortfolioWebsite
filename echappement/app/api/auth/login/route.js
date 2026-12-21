import { headers } from "next/headers";
import { db } from "@/lib/db";
import { handler, json, readJson, assertSameOrigin, clientIp, HttpError } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { verifyPassword, burnPasswordCheck } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { loginSchema } from "@/lib/validation";
import { mergeVisitorIntoUser } from "@/services/shop";
import { logActivity } from "@/services/activity";

const FAILED = "That email and password don't match an account.";

export const POST = handler(async (request) => {
  assertSameOrigin(request);
  const ip = await clientIp();
  await enforceRateLimit("login-ip", ip, { limit: 30, windowSec: 900 });
  const { email, password } = await readJson(request, loginSchema);
  await enforceRateLimit("login-email", email, { limit: 8, windowSec: 900 });
  const admin = new URL(request.url).searchParams.get("scope") === "admin";

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    await burnPasswordCheck(password);
    throw new HttpError(401, FAILED);
  }
  if (!(await verifyPassword(password, user.passwordHash))) throw new HttpError(401, FAILED);
  if (user.status !== "ACTIVE") throw new HttpError(403, "This account is suspended. Please contact the concierge.");
  if (admin && !can(user, "admin:access")) throw new HttpError(403, "This account doesn't have access to the atelier dashboard.");

  await createSession(user.id, (await headers()).get("user-agent"));
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  if (can(user, "admin:access")) await logActivity(user, "login", "user", user.id, `${user.name} signed in`);
  else await mergeVisitorIntoUser(user.id);
  return json({ ok: true, role: user.role });
});
