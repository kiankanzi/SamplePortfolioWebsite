import { headers } from "next/headers";
import { db } from "@/lib/db";
import { handler, json, readJson, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { enforceRateLimit } from "@/lib/rate-limit";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroyAllSessions } from "@/lib/auth/session";
import { passwordChangeSchema } from "@/lib/validation";

// Changing the password signs out every other device.
export const POST = handler(async (request) => {
  const user = await authorizeMutation(request);
  await enforceRateLimit("password", user.id, { limit: 6, windowSec: 900 });
  const { current, next } = await readJson(request, passwordChangeSchema);
  const row = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!(await verifyPassword(current, row.passwordHash))) throw new HttpError(422, "Your current password is incorrect.", { fields: { current: "Incorrect password." } });
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  await destroyAllSessions(user.id);
  await createSession(user.id, (await headers()).get("user-agent"));
  return json({ ok: true });
});
