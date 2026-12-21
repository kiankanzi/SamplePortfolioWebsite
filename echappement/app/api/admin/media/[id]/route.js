import { db } from "@/lib/db";
import { handler, json, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { deleteMedia, mediaUrl } from "@/services/media";
import { logActivity } from "@/services/activity";

export const DELETE = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "media:write");
  const { id } = await params;
  const media = await db.media.findUnique({ where: { id }, select: { id: true, filename: true, storage: true, _count: { select: { models: true } } } });
  if (!media) throw new HttpError(404, "File not found.");
  if (media._count.models) throw new HttpError(409, "This file is used by a 3D model. Delete the model first.");
  const url = mediaUrl(media);
  const [products, images, brands, categories] = await Promise.all([
    db.product.count({ where: { mainImage: url } }),
    db.productImage.count({ where: { url } }),
    db.brand.count({ where: { logoUrl: url } }),
    db.category.count({ where: { imageUrl: url } }),
  ]);
  if (products + images + brands + categories) throw new HttpError(409, "This image is still used in the catalogue. Replace it there first.");
  await deleteMedia(id);
  await logActivity(user, "delete", "media", id, `Deleted ${media.filename}`);
  return json({ deleted: true });
});
