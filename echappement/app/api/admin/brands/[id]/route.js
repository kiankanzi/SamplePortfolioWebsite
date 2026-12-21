import { db } from "@/lib/db";
import { handler, json, readJson, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { brandSchema } from "@/lib/validation";
import { uniqueGuard } from "@/services/admin-catalog";
import { logActivity } from "@/services/activity";
import { revalidateCatalog } from "@/services/revalidate";

export const PATCH = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "catalog:write");
  const { id } = await params;
  const data = await readJson(request, brandSchema);
  const brand = await db.brand.update({ where: { id }, data }).catch((e) => {
    if (e?.code === "P2025") throw new HttpError(404, "Maison not found.");
    return uniqueGuard(e, { slug: "This URL slug", name: "This name" });
  });
  await logActivity(user, "update", "brand", id, `Edited the maison ${brand.name}`);
  revalidateCatalog({ brands: true });
  return json({ id });
});

export const DELETE = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "catalog:write");
  const { id } = await params;
  const brand = await db.brand.findUnique({ where: { id }, select: { name: true, _count: { select: { products: true } } } });
  if (!brand) throw new HttpError(404, "Maison not found.");
  if (brand._count.products) throw new HttpError(409, `${brand.name} still has ${brand._count.products} watches. Move or delete them first.`);
  await db.brand.delete({ where: { id } });
  await logActivity(user, "delete", "brand", id, `Deleted the maison ${brand.name}`);
  revalidateCatalog({ brands: true });
  return json({ deleted: true });
});
