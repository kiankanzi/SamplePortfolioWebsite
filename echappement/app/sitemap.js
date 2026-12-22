import { cacheLife, cacheTag } from "next/cache";
import { TAGS, getAllProductSlugs, getArticles, getBrands, getCategories } from "@/services/catalog";

const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const STATIC = ["/", "/watches", "/brands", "/complications", "/design", "/anatomy", "/viewer", "/compare", "/journal", "/about", "/contact", "/care", "/shipping", "/faq", "/privacy", "/terms"];

// Regenerated with the catalogue: a published watch, maison, collection or article appears here.
export default async function sitemap() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products, TAGS.brands, TAGS.categories, TAGS.articles);
  const [slugs, brands, categories, articles] = await Promise.all([getAllProductSlugs(), getBrands(), getCategories(), getArticles()]);
  return [
    ...STATIC.map((path) => ({ url: `${site}${path}`, changeFrequency: path === "/" ? "daily" : "weekly", priority: path === "/" ? 1 : 0.7 })),
    ...brands.map((b) => ({ url: `${site}/brands/${b.slug}`, changeFrequency: "weekly", priority: 0.7 })),
    ...categories.map((c) => ({ url: `${site}/collections/${c.slug}`, changeFrequency: "weekly", priority: 0.6 })),
    ...slugs.map((slug) => ({ url: `${site}/watches/${slug}`, changeFrequency: "weekly", priority: 0.8 })),
    ...articles.map((a) => ({ url: `${site}/journal/${a.slug}`, lastModified: a.publishedAt, changeFrequency: "monthly", priority: 0.5 })),
  ];
}
