// Catalogue constants shared by server queries and client filters.
export const SORTS = {
  featured: { label: "Curated", orderBy: [{ featured: "desc" }, { soldCount: "desc" }, { name: "asc" }] },
  "best-selling": { label: "Most sought", orderBy: [{ soldCount: "desc" }, { name: "asc" }] },
  newest: { label: "Newest references", orderBy: [{ releaseYear: "desc" }, { name: "asc" }] },
  "price-asc": { label: "Price, low to high", orderBy: [{ priceCents: "asc" }, { name: "asc" }] },
  "price-desc": { label: "Price, high to low", orderBy: [{ priceCents: "desc" }, { name: "asc" }] },
  name: { label: "Name, A to Z", orderBy: [{ name: "asc" }] },
};

export const MOVEMENTS = ["AUTOMATIC", "MANUAL", "QUARTZ", "SPRING_DRIVE"];

export const PAGE_SIZE = 18;
