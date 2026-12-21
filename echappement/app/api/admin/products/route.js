import { handler, json, readJson } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { productSchema } from "@/lib/validation";
import { saveProduct } from "@/services/admin-catalog";
import { logActivity } from "@/services/activity";
import { revalidateCatalog } from "@/services/revalidate";

export const POST = handler(async (request) => {
  const user = await authorizeMutation(request, "catalog:write");
  const input = await readJson(request, productSchema);
  const product = await saveProduct(input);
  await logActivity(user, "create", "product", product.id, `Added ${product.name}`);
  revalidateCatalog({ productSlugs: [product.slug], brands: true, categories: true });
  return json({ id: product.id, slug: product.slug }, { status: 201 });
});
