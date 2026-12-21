import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { PageHeader } from "@/features/admin/ui";
import { BrandEditor } from "@/features/admin/editors";

export const metadata = { title: "Brand" };
export const instant = false;

export default async function BrandEditPage({ params }) {
  await requireAdmin("catalog:write");
  const { id } = await params;
  const brand = id === "new" ? null : await db.brand.findUnique({ where: { id } });
  if (id !== "new" && !brand) notFound();
  return (
    <>
      <p className="mb-6 text-xs text-muted">
        <Link href="/admin/brands" className="link hover:text-ivory">
          Brands
        </Link>
      </p>
      <PageHeader eyebrow="Catalogue" title={brand ? brand.name : "New brand"}>
        {brand && (
          <Link href={`/brands/${brand.slug}`} target="_blank" className="btn btn-outline btn-sm">
            View in store
          </Link>
        )}
      </PageHeader>
      <BrandEditor brand={brand} />
    </>
  );
}
