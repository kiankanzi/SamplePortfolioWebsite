import { db } from "@/lib/db";
import { handler, json, readJson, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { modelUpdateSchema } from "@/lib/validation";
import { logActivity } from "@/services/activity";
import { revalidateCatalog } from "@/services/revalidate";

export const PATCH = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "catalog:write");
  const { id } = await params;
  const { productIds, ...input } = await readJson(request, modelUpdateSchema);
  const before = await db.model3D.findUnique({ where: { id }, include: { products: { select: { slug: true } } } });
  if (!before) throw new HttpError(404, "Model not found.");
  const model = await db.model3D.update({
    where: { id },
    data: { ...input, ...(productIds ? { products: { set: productIds.map((pid) => ({ id: pid })) } } : {}) },
    include: { products: { select: { slug: true } } },
  });
  await logActivity(user, "update", "model", id, `Edited the 3D model ${model.name}`);
  revalidateCatalog({ productSlugs: [...before.products, ...model.products].map((p) => p.slug) });
  return json({ ok: true });
});

export const DELETE = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "catalog:write");
  const { id } = await params;
  const model = await db.model3D.findUnique({ where: { id }, include: { products: { select: { slug: true } } } });
  if (!model) throw new HttpError(404, "Model not found.");
  await db.model3D.delete({ where: { id } });
  await logActivity(user, "delete", "model", id, `Deleted the 3D model ${model.name}`);
  revalidateCatalog({ productSlugs: model.products.map((p) => p.slug) });
  return json({ deleted: true });
});
