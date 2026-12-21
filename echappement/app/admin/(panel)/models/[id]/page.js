import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { getProductPicker } from "@/services/admin";
import { PageHeader } from "@/features/admin/ui";
import { ModelEditor } from "@/features/admin/model-editor";

export const metadata = { title: "3D model" };
export const instant = false;

export default async function ModelEditPage({ params }) {
  await requireAdmin("catalog:write");
  const { id } = await params;
  const [model, products] = await Promise.all([
    id === "new" ? null : db.model3D.findUnique({ where: { id }, include: { products: { select: { id: true } }, media: { select: { filename: true } } } }),
    getProductPicker(),
  ]);
  if (id !== "new" && !model) notFound();
  return (
    <>
      <p className="mb-6 text-xs text-muted">
        <Link href="/admin/models" className="link hover:text-ivory">
          3D models
        </Link>
      </p>
      <PageHeader eyebrow="Catalogue" title={model ? model.name : "New 3D model"} description={model ? undefined : "Upload or choose a GLB file. Its node names are read on the server so you can map them to the watch's parts."} />
      <ModelEditor
        model={
          model && {
            id: model.id,
            name: model.name,
            mediaId: model.mediaId,
            filename: model.media?.filename ?? model.url.split("/").pop(),
            format: model.format,
            scale: model.scale,
            notes: model.notes,
            partMap: model.partMap ?? {},
            nodeNames: model.nodeNames,
            productIds: model.products.map((p) => p.id),
          }
        }
        products={products.map((p) => ({ id: p.id, name: p.name, brand: p.brand.name }))}
      />
    </>
  );
}
