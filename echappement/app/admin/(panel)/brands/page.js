import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { listBrands } from "@/services/admin";
import { Badge, Empty, PageHeader, Table, Td, Th } from "@/features/admin/ui";

export const metadata = { title: "Brands" };
export const instant = false;

export default async function BrandsPage() {
  await requireAdmin("catalog:write");
  const brands = await listBrands();
  return (
    <>
      <PageHeader eyebrow="Catalogue" title="Brands" description="The maisons the boutique carries. A maison with products can't be deleted; move or remove its watches first.">
        <Link href="/admin/brands/new" className="btn btn-primary btn-sm">
          New brand
        </Link>
      </PageHeader>
      {brands.length ? (
        <Table>
          <thead>
            <tr>
              <Th>Order</Th>
              <Th>Name</Th>
              <Th>Origin</Th>
              <Th>Founded</Th>
              <Th>Products</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {brands.map((b) => (
              <tr key={b.id} className="hover:bg-surface">
                <Td className="num text-muted">{b.sortOrder}</Td>
                <Td>
                  <Link href={`/admin/brands/${b.id}`} className="link">
                    {b.name}
                  </Link>
                </Td>
                <Td className="text-ivory-dim">{[b.city, b.country].filter(Boolean).join(", ")}</Td>
                <Td className="num">{b.founded}</Td>
                <Td className="num">{b._count.products}</Td>
                <Td className="text-right">{b.featured && <Badge tone="gold">Featured</Badge>}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No brands yet.</Empty>
      )}
    </>
  );
}
