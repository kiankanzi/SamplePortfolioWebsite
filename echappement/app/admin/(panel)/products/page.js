import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { listProducts } from "@/services/admin";
import { AvailabilityBadge, Empty, FilterBar, PageHeader, Pager, StatusBadge, Table, Td, Th, inputClass, qs, selectClass } from "@/features/admin/ui";

export const metadata = { title: "Products" };
export const instant = false;

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const STATUSES = ["PUBLISHED", "DRAFT", "ARCHIVED"];

export default async function ProductsPage({ searchParams }) {
  await requireAdmin("catalog:write");
  const sp = await searchParams;
  const q = String(sp.q ?? "").slice(0, 100);
  const brand = /^[a-z0-9-]{1,120}$/.test(sp.brand ?? "") ? sp.brand : "";
  const status = STATUSES.includes(sp.status) ? sp.status : "";
  const [data, brands] = await Promise.all([listProducts({ q, brand, status, page: sp.page }), db.brand.findMany({ orderBy: { name: "asc" }, select: { slug: true, name: true } })]);
  return (
    <>
      <PageHeader eyebrow="Catalogue" title="Products" description="Every reference, published or not. Watches that appear in orders are archived instead of deleted.">
        <Link href="/admin/products/new" className="btn btn-primary btn-sm">
          New product
        </Link>
      </PageHeader>
      <FilterBar>
        <label className="grid gap-1 text-xs text-muted">
          Search
          <input name="q" defaultValue={q} placeholder="Name, reference or SKU" className={`${inputClass} w-64`} />
        </label>
        <label className="grid gap-1 text-xs text-muted">
          Brand
          <select name="brand" defaultValue={brand} className={selectClass}>
            <option value="">All brands</option>
            {brands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs text-muted">
          Status
          <select name="status" defaultValue={status} className={selectClass}>
            <option value="">Any status</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </label>
      </FilterBar>
      {data.rows.length ? (
        <Table>
          <thead>
            <tr>
              <Th className="w-16" />
              <Th>Watch</Th>
              <Th>SKU</Th>
              <Th className="text-right">Price</Th>
              <Th className="text-right">Stock</Th>
              <Th>Availability</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((p) => (
              <tr key={p.id} className="hover:bg-surface">
                <Td>
                  <span className="relative block size-12 bg-surface">{p.mainImage && <Image src={p.mainImage} alt="" fill sizes="48px" className="object-contain" />}</span>
                </Td>
                <Td>
                  <Link href={`/admin/products/${p.id}`} className="link">
                    {p.name}
                  </Link>
                  <span className="mt-1 block text-xs text-muted">
                    {p.brand.name} · Ref. {p.reference}
                    {p.featured && " · featured"}
                    {p.isDemo && " · demo price"}
                  </span>
                </Td>
                <Td className="num text-xs text-ivory-dim">{p.sku}</Td>
                <Td className="num text-right">{money.format(p.priceCents / 100)}</Td>
                <Td className="num text-right">{p.stock}</Td>
                <Td>
                  <AvailabilityBadge value={p.availability} />
                </Td>
                <Td>
                  <StatusBadge value={p.status} />
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No products match.</Empty>
      )}
      <Pager {...data} href={(page) => `/admin/products${qs({ q, brand, status, page })}`} />
    </>
  );
}
