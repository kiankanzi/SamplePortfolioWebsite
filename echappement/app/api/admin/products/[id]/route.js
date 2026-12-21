import { db } from "@/lib/db";
import { handler, json, readJson, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { productSchema } from "@/lib/validation";
import { saveProduct } from "@/services/admin-catalog";
import { logActivity } from "@/services/activity";
import { revalidateCatalog } from "@/services/revalidate";

export const PATCH = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "catalog:write");
  const { id } = await params;
  const before = await db.product.findUnique({ where: { id }, select: { slug: true } });
  if (!before) throw new HttpError(404, "Product not found.");
  const input = await readJson(request, productSchema);
  const product = await saveProduct(input, id);
  await logActivity(user, "update", "product", id, `Edited ${product.name}`);
  revalidateCatalog({ productSlugs: [before.slug, product.slug], brands: true, categories: true });
  return json({ id, slug: product.slug });
});

// Products that appear in orders are archived, not deleted, so order history stays intact.
export const DELETE = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "catalog:write");
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id }, select: { name: true, slug: true, _count: { select: { orderItems: true } } } });
  if (!product) throw new HttpError(404, "Product not found.");
  if (product._count.orderItems > 0) {
    await db.product.update({ where: { id }, data: { status: "ARCHIVED" } });
    await logActivity(user, "archive", "product", id, `Archived ${product.name} (it appears in orders)`);
    revalidateCatalog({ productSlugs: [product.slug], brands: true, categories: true });
    return json({ archived: true });
  }
  await db.product.delete({ where: { id } });
  await logActivity(user, "delete", "product", id, `Deleted ${product.name}`);
  revalidateCatalog({ productSlugs: [product.slug], brands: true, categories: true });
  return json({ deleted: true });
});
