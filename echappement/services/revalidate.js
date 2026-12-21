import "server-only";
import { revalidateTag } from "next/cache";
import { TAGS } from "@/services/catalog";

/*
  Cache invalidation after writes. `expire: 0` makes the next request rebuild instead of
  serving stale data, so an edit in the admin (or a sold-out watch after checkout) shows up
  straight away.
*/
const NOW = { expire: 0 };

export function revalidateCatalog({ productSlugs = [], brands = false, categories = false } = {}) {
  revalidateTag(TAGS.products, NOW);
  for (const slug of productSlugs) if (slug) revalidateTag(TAGS.product(slug), NOW);
  if (brands) revalidateTag(TAGS.brands, NOW);
  if (categories) revalidateTag(TAGS.categories, NOW);
}

export function revalidateSettings() {
  revalidateTag("settings", NOW);
}

export function revalidateArticles() {
  revalidateTag(TAGS.articles, NOW);
}
