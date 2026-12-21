import { MOVEMENTS, SORTS } from "@/services/catalog-constants";

/*
  Turns URL search params into a safe catalogue query: unknown values are dropped, numbers
  are clamped. Shared by the listing, brand, collection and search pages.
*/
export const PRICE_BANDS = [
  { id: "under-10k", label: "Under $10,000", max: 10000 },
  { id: "10k-25k", label: "$10,000 – $25,000", min: 10000, max: 25000 },
  { id: "25k-75k", label: "$25,000 – $75,000", min: 25000, max: 75000 },
  { id: "75k-200k", label: "$75,000 – $200,000", min: 75000, max: 200000 },
  { id: "over-200k", label: "Above $200,000", min: 200000 },
];

const list = (v) =>
  []
    .concat(v ?? [])
    .flatMap((s) => String(s).split(","))
    .map((s) => s.trim().toLowerCase())
    .filter((s) => /^[a-z0-9-]{1,80}$/.test(s))
    .slice(0, 20);

export function parseCatalogQuery(sp = {}, fixed = {}) {
  const one = (k) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]);
  const band = PRICE_BANDS.find((b) => b.id === one("price"));
  const page = Math.min(Math.max(parseInt(one("page"), 10) || 1, 1), 500);
  const sort = SORTS[one("sort")] ? one("sort") : "featured";
  return {
    q: String(one("q") ?? "").trim().slice(0, 100),
    brands: fixed.brand ? [fixed.brand] : list(sp.brand),
    categories: fixed.category ? [fixed.category] : list(sp.collection),
    movements: list(sp.movement).map((m) => m.toUpperCase().replace(/-/g, "_")).filter((m) => MOVEMENTS.includes(m)),
    minPrice: band?.min ?? null,
    maxPrice: band?.max ?? null,
    price: band?.id ?? null,
    sort,
    page,
  };
}
