import { db } from "@/lib/db";
import { handler, json, readJson, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { categorySchema } from "@/lib/validation";
import { uniqueGuard } from "@/services/admin-catalog";
import { logActivity } from "@/services/activity";
import { revalidateCatalog } from "@/services/revalidate";

export const PATCH = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "catalog:write");
  const { id } = await params;
  const data = await readJson(request, categorySchema);
  const category = await db.category.update({ where: { id }, data }).catch((e) => {
    if (e?.code === "P2025") throw new HttpError(404, "Collection not found.");
    return uniqueGuard(e, { slug: "This URL slug", name: "This name" });
  });
  await logActivity(user, "update", "category", id, `Edited the collection ${category.name}`);
  revalidateCatalog({ categories: true });
  return json({ id });
});

// Deleting a collection only unlinks its watches; the watches stay in the catalogue.
export const DELETE = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "catalog:write");
  const { id } = await params;
  const category = await db.category.findUnique({ where: { id }, select: { name: true } });
  if (!category) throw new HttpError(404, "Collection not found.");
  await db.category.delete({ where: { id } });
  await logActivity(user, "delete", "category", id, `Deleted the collection ${category.name}`);
  revalidateCatalog({ categories: true });
  return json({ deleted: true });
});
