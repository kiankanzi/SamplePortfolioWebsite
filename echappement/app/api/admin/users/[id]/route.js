import { db } from "@/lib/db";
import { handler, json, readJson, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { destroyAllSessions } from "@/lib/auth/session";
import { userUpdateSchema } from "@/lib/validation";
import { logActivity } from "@/services/activity";

export const PATCH = handler(async (request, { params }) => {
  const actor = await authorizeMutation(request, "users:write");
  const { id } = await params;
  const input = await readJson(request, userUpdateSchema);
  if (id === actor.id) throw new HttpError(409, "You can't change your own role or status. Ask another administrator.");
  const target = await db.user.findUnique({ where: { id }, select: { id: true, name: true, role: true, status: true } });
  if (!target) throw new HttpError(404, "Account not found.");

  // Never leave the store without an active administrator.
  const losingAdmin = target.role === "ADMIN" && target.status === "ACTIVE" && ((input.role && input.role !== "ADMIN") || input.status === "SUSPENDED");
  if (losingAdmin) {
    const admins = await db.user.count({ where: { role: "ADMIN", status: "ACTIVE" } });
    if (admins <= 1) throw new HttpError(409, "This is the last active administrator.");
  }
  await db.user.update({ where: { id }, data: input });
  if (input.status === "SUSPENDED" || (input.role && input.role !== target.role)) await destroyAllSessions(id);
  const changes = [input.role && input.role !== target.role ? `role ${input.role.toLowerCase()}` : null, input.status && input.status !== target.status ? input.status.toLowerCase() : null].filter(Boolean);
  await logActivity(actor, "update", "user", id, `${target.name}: ${changes.join(", ") || "no change"}`);
  return json({ ok: true });
});
