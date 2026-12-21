import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { listModels } from "@/services/admin";
import { gltfHasParts } from "@/features/watch3d/gltf-flags";
import { Badge, Empty, PageHeader, Table, Td, Th } from "@/features/admin/ui";

export const metadata = { title: "3D models" };
export const instant = false;

export default async function ModelsPage() {
  await requireAdmin("catalog:write");
  const models = await listModels();
  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="3D models"
        description="Uploaded GLB or GLTF files that replace the procedural watch on product pages. A model can be exploded in the anatomy viewer only once its parts are mapped; a single merged mesh is shown whole."
      >
        <Link href="/admin/models/new" className="btn btn-primary btn-sm">
          New model
        </Link>
      </PageHeader>
      {models.length ? (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>File</Th>
              <Th>Size</Th>
              <Th>Parts</Th>
              <Th>Watches</Th>
            </tr>
          </thead>
          <tbody>
            {models.map((m) => {
              const mapped = Object.values(m.partMap ?? {}).filter(Boolean).length;
              return (
                <tr key={m.id} className="hover:bg-surface">
                  <Td>
                    <Link href={`/admin/models/${m.id}`} className="link">
                      {m.name}
                    </Link>
                  </Td>
                  <Td className="text-ivory-dim">{m.media?.filename ?? m.url}</Td>
                  <Td className="num text-ivory-dim">{m.sizeBytes ? `${(m.sizeBytes / 1048576).toFixed(1)} MB` : "—"}</Td>
                  <Td>{gltfHasParts(m) ? <Badge tone="green">{mapped} mapped</Badge> : <Badge tone="gold">Whole only</Badge>}</Td>
                  <Td className="num">{m.products.length}</Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <Empty>No 3D models yet. Every watch uses the procedural model, which has all eleven parts.</Empty>
      )}
    </>
  );
}
