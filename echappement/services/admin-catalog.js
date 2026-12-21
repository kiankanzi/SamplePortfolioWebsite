import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
import { normalizeAppearance } from "@/features/watch3d/appearance";

// Unique-constraint violations become a 409 naming the field, instead of a 500.
export function uniqueGuard(error, labels) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    const target = [].concat(error.meta?.target ?? error.meta?.driverAdapterError?.cause?.constraint?.fields ?? []).join(",");
    const field = Object.keys(labels).find((f) => target.includes(f)) ?? Object.keys(labels)[0];
    throw new HttpError(409, `${labels[field]} is already in use.`, { fields: { [field]: "Already in use." } });
  }
  throw error;
}

export async function saveProduct(input, id = null) {
  const { categoryIds, gallery, appearance, model3dId, ...fields } = input;
  const brand = await db.brand.findUnique({ where: { id: fields.brandId }, select: { id: true } });
  if (!brand) throw new HttpError(422, "Choose a maison.", { fields: { brandId: "Unknown maison." } });
  if (!fields.mainImage && !gallery.length) {
    throw new HttpError(422, "Every watch needs at least one image.", { fields: { mainImage: "Choose a main image or add one to the gallery." } });
  }
  const data = {
    ...fields,
    appearance: normalizeAppearance(appearance),
    model3d: model3dId ? { connect: { id: model3dId } } : id ? { disconnect: true } : undefined,
    categories: { set: categoryIds.map((cid) => ({ id: cid })) },
    mainImage: fields.mainImage ?? gallery[0]?.url ?? null,
  };
  delete data.brandId;
  data.brand = { connect: { id: fields.brandId } };
  try {
    return await db.$transaction(async (tx) => {
      const product = id
        ? await tx.product.update({ where: { id }, data })
        : await tx.product.create({ data: { ...data, categories: { connect: categoryIds.map((cid) => ({ id: cid })) } } });
      await tx.productImage.deleteMany({ where: { productId: product.id } });
      if (gallery.length) {
        await tx.productImage.createMany({ data: gallery.map((g, i) => ({ productId: product.id, url: g.url, alt: g.alt, sortOrder: i })) });
      }
      return product;
    });
  } catch (error) {
    uniqueGuard(error, { slug: "This URL slug", sku: "This SKU" });
  }
}
