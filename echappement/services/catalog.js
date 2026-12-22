import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { normalizeAppearance } from "@/features/watch3d/appearance";

/*
  Read side of the catalogue. Every function is cached with `use cache` and tagged, so pages
  prerender into the static shell and admin edits invalidate exactly what changed
  (see services/revalidate.js). Only published products are ever returned here.
*/

export const TAGS = {
  products: "products",
  product: (slug) => `product:${slug}`,
  brands: "brands",
  categories: "categories",
  articles: "articles",
  settings: "settings",
};

const PUBLISHED = { status: "PUBLISHED" };

const CARD_SELECT = {
  id: true,
  slug: true,
  name: true,
  reference: true,
  priceCents: true,
  currency: true,
  mainImage: true,
  availability: true,
  movementType: true,
  caseDiameterMm: true,
  caseMaterial: true,
  isDemo: true,
  releaseYear: true,
  brand: { select: { name: true, slug: true } },
  images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" }, take: 2 },
};

import { MOVEMENTS, PAGE_SIZE, SORTS } from "@/services/catalog-constants";

export { MOVEMENTS, PAGE_SIZE, SORTS };

export async function getBrands() {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.brands, TAGS.products);
  const brands = await db.brand.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: { where: PUBLISHED } } },
      products: {
        where: PUBLISHED,
        orderBy: [{ featured: "desc" }, { soldCount: "desc" }],
        take: 1,
        select: { mainImage: true, name: true, slug: true },
      },
    },
  });
  return brands.map(({ _count, products, ...b }) => ({ ...b, productCount: _count.products, signature: products[0] ?? null }));
}

export async function getBrand(slug) {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.brands, TAGS.products);
  const brand = await db.brand.findUnique({ where: { slug } });
  if (!brand) return null;
  const products = await db.product.findMany({
    where: { ...PUBLISHED, brandId: brand.id },
    orderBy: [{ featured: "desc" }, { soldCount: "desc" }],
    select: { ...CARD_SELECT, tagline: true, featured: true, appearance: true },
  });
  return { ...brand, products };
}

export async function getCategories() {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.categories, TAGS.products);
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: { where: PUBLISHED } } },
      products: {
        where: PUBLISHED,
        orderBy: [{ featured: "desc" }, { soldCount: "desc" }],
        take: 3,
        select: { mainImage: true, name: true, slug: true, brand: { select: { name: true } } },
      },
    },
  });
  return categories.map(({ _count, products, ...c }) => ({ ...c, productCount: _count.products, preview: products }));
}

export async function getCategory(slug) {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.categories, TAGS.products);
  return db.category.findUnique({ where: { slug } });
}

export async function getFeaturedProducts(limit = 12) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  const rows = await db.product.findMany({
    where: { ...PUBLISHED, featured: true },
    orderBy: [{ soldCount: "desc" }],
    take: limit,
    select: { ...CARD_SELECT, tagline: true, appearance: true },
  });
  return rows.map((p) => ({ ...p, appearance: normalizeAppearance(p.appearance) }));
}

export async function getBestSellers(limit = 8) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  return db.product.findMany({
    where: { ...PUBLISHED, availability: { not: "SOLD_OUT" } },
    orderBy: [{ soldCount: "desc" }, { name: "asc" }],
    take: limit,
    select: CARD_SELECT,
  });
}

export async function getProduct(slug) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products, TAGS.product(slug));
  const product = await db.product.findFirst({
    where: { slug, ...PUBLISHED },
    include: {
      brand: true,
      images: { orderBy: { sortOrder: "asc" } },
      categories: { select: { name: true, slug: true } },
      model3d: { select: { id: true, name: true, url: true, format: true, partMap: true, scale: true } },
    },
  });
  if (!product) return null;
  return { ...product, appearance: normalizeAppearance(product.appearance) };
}

export async function getRelatedProducts(product, limit = 4) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  const categorySlugs = product.categories.map((c) => c.slug);
  const sameCategory = await db.product.findMany({
    where: {
      ...PUBLISHED,
      id: { not: product.id },
      brandId: { not: product.brandId },
      categories: { some: { slug: { in: categorySlugs } } },
    },
    orderBy: { soldCount: "desc" },
    take: limit,
    select: CARD_SELECT,
  });
  if (sameCategory.length >= limit) return sameCategory;
  const more = await db.product.findMany({
    where: { ...PUBLISHED, id: { notIn: [product.id, ...sameCategory.map((p) => p.id)] }, brandId: product.brandId },
    orderBy: { soldCount: "desc" },
    take: limit - sameCategory.length,
    select: CARD_SELECT,
  });
  return [...sameCategory, ...more];
}

// Slugs for generateStaticParams: prerender every published product at build time.
export async function getAllProductSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  const rows = await db.product.findMany({ where: PUBLISHED, select: { slug: true } });
  return rows.map((r) => r.slug);
}

export async function getPriceBounds() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  const agg = await db.product.aggregate({ where: PUBLISHED, _min: { priceCents: true }, _max: { priceCents: true } });
  return { min: agg._min.priceCents ?? 0, max: agg._max.priceCents ?? 0 };
}

/*
  Listing and search. `query` is the already-parsed object from lib/catalog-query.js,
  so only known values reach Prisma. Each word of `q` must match at least one field.
*/
export async function findProducts(query) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  const { q, brands, categories, movements, minPrice, maxPrice, sort, page, pageSize = PAGE_SIZE } = query;
  const and = [];
  for (const word of (q || "").split(/\s+/).filter(Boolean).slice(0, 6)) {
    const contains = { contains: word, mode: "insensitive" };
    and.push({
      OR: [
        { name: contains },
        { reference: contains },
        { calibre: contains },
        { caseMaterial: contains },
        { dialColor: contains },
        { tagline: contains },
        { brand: { name: contains } },
        { categories: { some: { name: contains } } },
      ],
    });
  }
  const where = {
    ...PUBLISHED,
    AND: and,
    ...(brands?.length ? { brand: { slug: { in: brands } } } : {}),
    ...(categories?.length ? { categories: { some: { slug: { in: categories } } } } : {}),
    ...(movements?.length ? { movementType: { in: movements } } : {}),
    ...(minPrice != null || maxPrice != null
      ? { priceCents: { ...(minPrice != null ? { gte: minPrice * 100 } : {}), ...(maxPrice != null ? { lte: maxPrice * 100 } : {}) } }
      : {}),
  };
  const [total, items] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      orderBy: (SORTS[sort] ?? SORTS.featured).orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: CARD_SELECT,
    }),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / pageSize)), pageSize };
}

// How every watch looks, for matching a visitor's own design to the catalogue.
export async function getLooks() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  const rows = await db.product.findMany({
    where: { ...PUBLISHED, availability: { not: "SOLD_OUT" } },
    select: { slug: true, name: true, mainImage: true, priceCents: true, currency: true, caseDiameterMm: true, appearance: true, brand: { select: { name: true } } },
  });
  return rows.map(({ caseDiameterMm, appearance, brand, ...p }) => ({ ...p, brand: brand.name, sizeMm: caseDiameterMm, appearance: normalizeAppearance(appearance) }));
}

// Watches whose list of functions contains any of the given ones, the most sought first.
export async function getProductsWithFunctions(functions, limit = 4) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  return db.product.findMany({
    where: { ...PUBLISHED, functions: { hasSome: functions } },
    orderBy: [{ featured: "desc" }, { soldCount: "desc" }, { name: "asc" }],
    take: limit,
    select: CARD_SELECT,
  });
}

export async function getProductsBySlugs(slugs) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  if (!slugs.length) return [];
  const rows = await db.product.findMany({
    where: { ...PUBLISHED, slug: { in: slugs } },
    include: { brand: { select: { name: true, slug: true } } },
  });
  return slugs.map((s) => rows.find((r) => r.slug === s)).filter(Boolean);
}

// A light index for client-side pickers (comparison, viewer): every published watch.
export async function getProductIndex() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  return db.product.findMany({
    where: PUBLISHED,
    orderBy: [{ brand: { sortOrder: "asc" } }, { name: "asc" }],
    select: { slug: true, name: true, mainImage: true, brand: { select: { name: true } } },
  });
}

export async function getArticles() {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.articles);
  return db.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    select: { id: true, title: true, slug: true, category: true, excerpt: true, author: true, readingMinutes: true, coverImage: true, publishedAt: true },
  });
}

export async function getArticle(slug) {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.articles);
  return db.article.findFirst({ where: { slug, status: "PUBLISHED" } });
}

export async function getStats() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products, TAGS.brands);
  const [products, brands] = await Promise.all([db.product.count({ where: PUBLISHED }), db.brand.count()]);
  return { products, brands };
}

// Three watches built for the same job, for the homepage comparison: the best-selling
// references of the largest collection, so it follows the catalogue as it changes.
export async function getComparisonSet(limit = 3) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products, TAGS.categories);
  const categories = await db.category.findMany({
    select: { id: true, name: true, slug: true, _count: { select: { products: { where: PUBLISHED } } } },
  });
  const category = categories.sort((a, b) => b._count.products - a._count.products)[0];
  if (!category) return null;
  const products = await db.product.findMany({
    where: { ...PUBLISHED, categories: { some: { id: category.id } } },
    orderBy: [{ soldCount: "desc" }, { name: "asc" }],
    distinct: ["brandId"],
    take: limit,
    include: { brand: { select: { name: true, slug: true } } },
  });
  return { category: { name: category.name, slug: category.slug }, products };
}
