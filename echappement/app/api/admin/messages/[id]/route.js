import { db } from "@/lib/db";
import { handler, json, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";

// Mark a contact message handled (or open again).
export const PATCH = handler(async (request, { params }) => {
  await authorizeMutation(request, "orders:write");
  const { id } = await params;
  const message = await db.contactMessage.findUnique({ where: { id }, select: { handled: true } });
  if (!message) throw new HttpError(404, "Message not found.");
  await db.contactMessage.update({ where: { id }, data: { handled: !message.handled } });
  return json({ handled: !message.handled });
});
