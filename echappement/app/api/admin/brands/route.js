import { db } from "@/lib/db";
import { handler, json, readJson } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { brandSchema } from "@/lib/validation";
import { uniqueGuard } from "@/services/admin-catalog";
import { logActivity } from "@/services/activity";
import { revalidateCatalog } from "@/services/revalidate";

export const POST = handler(async (request) => {
  const user = await authorizeMutation(request, "catalog:write");
  const data = await readJson(request, brandSchema);
  const brand = await db.brand.create({ data }).catch((e) => uniqueGuard(e, { slug: "This URL slug", name: "This name" }));
  await logActivity(user, "create", "brand", brand.id, `Added the maison ${brand.name}`);
  revalidateCatalog({ brands: true });
  return json({ id: brand.id }, { status: 201 });
});
