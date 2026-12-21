import { db } from "@/lib/db";
import { handler, json, readJson } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { profileSchema } from "@/lib/validation";

export const PATCH = handler(async (request) => {
  const user = await authorizeMutation(request);
  const data = await readJson(request, profileSchema);
  await db.user.update({ where: { id: user.id }, data });
  return json({ ok: true });
});
