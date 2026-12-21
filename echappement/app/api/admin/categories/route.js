import { db } from "@/lib/db";
import { handler, json, readJson } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { categorySchema } from "@/lib/validation";
import { uniqueGuard } from "@/services/admin-catalog";
import { logActivity } from "@/services/activity";
import { revalidateCatalog } from "@/services/revalidate";

export const POST = handler(async (request) => {
  const user = await authorizeMutation(request, "catalog:write");
  const data = await readJson(request, categorySchema);
  const category = await db.category.create({ data }).catch((e) => uniqueGuard(e, { slug: "This URL slug", name: "This name" }));
  await logActivity(user, "create", "category", category.id, `Added the collection ${category.name}`);
  revalidateCatalog({ categories: true });
  return json({ id: category.id }, { status: 201 });
});
