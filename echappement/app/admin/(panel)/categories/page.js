import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { listCategories } from "@/services/admin";
import { Badge, Empty, PageHeader, Table, Td, Th } from "@/features/admin/ui";

export const metadata = { title: "Categories" };
export const instant = false;

export default async function CategoriesPage() {
  await requireAdmin("catalog:write");
  const categories = await listCategories();
  return (
    <>
      <PageHeader eyebrow="Catalogue" title="Categories" description="Collections group watches by purpose. A watch can belong to several.">
        <Link href="/admin/categories/new" className="btn btn-primary btn-sm">
          New category
        </Link>
      </PageHeader>
      {categories.length ? (
        <Table>
          <thead>
            <tr>
              <Th>Order</Th>
              <Th>Name</Th>
              <Th>Slug</Th>
              <Th>Products</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-surface">
                <Td className="num text-muted">{c.sortOrder}</Td>
                <Td>
                  <Link href={`/admin/categories/${c.id}`} className="link">
                    {c.name}
                  </Link>
                </Td>
                <Td className="text-ivory-dim">{c.slug}</Td>
                <Td className="num">{c._count.products}</Td>
                <Td className="text-right">{c.featured && <Badge tone="gold">Featured</Badge>}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No categories yet.</Empty>
      )}
    </>
  );
}
