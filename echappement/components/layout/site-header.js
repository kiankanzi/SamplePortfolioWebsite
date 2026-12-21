import { getBrands, getCategories } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import { Suspense } from "react";
import { HeaderClient, HeaderFallback } from "./header-client";

// Navigation data is cached with the catalogue, so the header is part of the static shell.
export async function SiteHeader() {
  const [brands, categories, settings] = await Promise.all([getBrands(), getCategories(), getSettings()]);
  const signature = brands.find((b) => b.featured && b.signature)?.signature ?? null;
  const props = {
    brands: brands.map((b) => ({ name: b.name, slug: b.slug, count: b.productCount })),
    categories: categories.map((c) => ({ name: c.name, slug: c.slug, count: c.productCount })),
    signature,
    announcement: settings.showAnnouncement && settings.announcement ? settings.announcement : null,
  };
  return (
    <Suspense fallback={<HeaderFallback {...props} />}>
      <HeaderClient {...props} />
    </Suspense>
  );
}
