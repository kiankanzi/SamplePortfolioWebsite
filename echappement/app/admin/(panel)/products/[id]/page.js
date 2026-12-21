import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getEditorOptions, getProductForEdit } from "@/services/admin";
import { DEFAULT_APPEARANCE, normalizeAppearance } from "@/features/watch3d/appearance";
import { PageHeader } from "@/features/admin/ui";
import { ProductEditor } from "@/features/admin/product-editor";

export const metadata = { title: "Product" };
export const instant = false;

const BLANK = {
  name: "",
  slug: "",
  sku: "",
  reference: "",
  brandId: "",
  categoryIds: [],
  tagline: "",
  description: "",
  priceCents: 0,
  stock: 0,
  availability: "IN_STOCK",
  status: "DRAFT",
  movementType: "AUTOMATIC",
  calibre: "",
  caseMaterial: "",
  caseDiameterMm: 40,
  caseThicknessMm: 12,
  dialColor: "",
  strapMaterial: "",
  waterResistanceM: 100,
  powerReserveHours: null,
  frequencyVph: 28800,
  jewels: null,
  crystal: "Sapphire",
  functions: ["Hours", "Minutes", "Seconds"],
  releaseYear: "",
  featured: false,
  isDemo: true,
  mainImage: "",
  gallery: [],
  appearance: DEFAULT_APPEARANCE,
  model3dId: null,
};

export default async function ProductEditPage({ params }) {
  await requireAdmin("catalog:write");
  const { id } = await params;
  const [product, options] = await Promise.all([id === "new" ? null : getProductForEdit(id), getEditorOptions()]);
  if (id !== "new" && !product) notFound();
  const initial = product
    ? {
        ...BLANK,
        ...Object.fromEntries(Object.keys(BLANK).map((k) => [k, product[k] ?? BLANK[k]])),
        appearance: normalizeAppearance(product.appearance),
        mainImage: product.mainImage ?? "",
      }
    : { ...BLANK, brandId: options.brands[0]?.id ?? "" };
  return (
    <>
      <p className="mb-6 text-xs text-muted">
        <Link href="/admin/products" className="link hover:text-ivory">
          Products
        </Link>
      </p>
      <PageHeader eyebrow="Catalogue" title={product ? product.name : "New product"}>
        {product?.status === "PUBLISHED" && (
          <Link href={`/watches/${product.slug}`} target="_blank" className="btn btn-outline btn-sm">
            View in store
          </Link>
        )}
      </PageHeader>
      <ProductEditor id={product?.id ?? null} initial={initial} options={options} />
    </>
  );
}
