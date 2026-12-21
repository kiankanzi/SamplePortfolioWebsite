import { db } from "@/lib/db";
import { handler, json, readJson, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { modelSchema } from "@/lib/validation";
import { glbNodeNames, mediaUrl } from "@/services/media";
import { logActivity } from "@/services/activity";
import { revalidateCatalog } from "@/services/revalidate";

export const POST = handler(async (request) => {
  const user = await authorizeMutation(request, "catalog:write");
  const { mediaId, productIds, ...input } = await readJson(request, modelSchema);
  const media = await db.media.findUnique({ where: { id: mediaId } });
  if (!media || media.kind !== "MODEL" || media.status !== "READY") throw new HttpError(422, "Upload a GLB or GLTF file first.", { fields: { mediaId: "Choose a 3D file." } });
  const nodeNames = await glbNodeNames(media);
  const model = await db.model3D.create({
    data: {
      ...input,
      mediaId,
      url: mediaUrl(media),
      format: media.mimeType === "model/gltf-binary" ? "glb" : "gltf",
      sizeBytes: media.size,
      nodeNames,
      products: { connect: productIds.map((id) => ({ id })) },
    },
    include: { products: { select: { slug: true } } },
  });
  await logActivity(user, "create", "model", model.id, `Added the 3D model ${model.name}`);
  revalidateCatalog({ productSlugs: model.products.map((p) => p.slug) });
  return json({ id: model.id, nodeNames }, { status: 201 });
});
