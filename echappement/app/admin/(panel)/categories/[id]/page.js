import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { PageHeader } from "@/features/admin/ui";
import { CategoryEditor } from "@/features/admin/editors";

export const metadata = { title: "Category" };
export const instant = false;

export default async function CategoryEditPage({ params }) {
  await requireAdmin("catalog:write");
  const { id } = await params;
  const category = id === "new" ? null : await db.category.findUnique({ where: { id } });
  if (id !== "new" && !category) notFound();
  return (
    <>
      <p className="mb-6 text-xs text-muted">
        <Link href="/admin/categories" className="link hover:text-ivory">
          Categories
        </Link>
      </p>
      <PageHeader eyebrow="Catalogue" title={category ? category.name : "New category"}>
        {category && (
          <Link href={`/collections/${category.slug}`} target="_blank" className="btn btn-outline btn-sm">
            View in store
          </Link>
        )}
      </PageHeader>
      <CategoryEditor category={category} />
    </>
  );
}
