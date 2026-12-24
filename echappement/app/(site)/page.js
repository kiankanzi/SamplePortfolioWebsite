import { getArticles, getBestSellers, getBrands, getCategories, getFeaturedProducts, getProduct, getProductsBySlugs, getStats } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import { PARTS } from "@/features/watch3d/parts";
import { Hero } from "@/features/home/hero";
import { Collections } from "@/features/home/collections";
import { Craft } from "@/features/home/craft";
import { Maisons } from "@/features/home/maisons";
import { Inside } from "@/features/home/inside";
import { FaceToFace } from "@/features/home/face-to-face";
import { Journal } from "@/features/home/journal";
import { FRONTS, HERO, LEAD } from "@/features/home/photos";
import { MOVEMENT_LABELS, dialCaption, formatMm, formatPowerReserve, formatPrice, formatWaterResistance } from "@/lib/format";

const ROWS = [
  ["diameter", "Diameter"],
  ["thickness", "Thickness"],
  ["water", "Water resistance"],
  ["power", "Power reserve"],
  ["movement", "Movement"],
  ["price", "Price"],
];

// Only what the section shows: the rest of the record would travel to the browser unused.
const facing = (p) => ({
  slug: p.slug,
  brand: p.brand.name,
  name: p.name,
  diameter: formatMm(p.caseDiameterMm) ?? "Not published",
  thickness: formatMm(p.caseThicknessMm) ?? "Not published",
  water: formatWaterResistance(p.waterResistanceM) ?? "Not published",
  power: formatPowerReserve(p.powerReserveHours) ?? "Not published",
  movement: MOVEMENT_LABELS[p.movementType],
  price: formatPrice(p.priceCents, p.currency),
});

export default async function HomePage() {
  const settings = await getSettings();
  const [house, stats, brands, categories, requested, photographed, articles] = await Promise.all([
    getProduct(settings.featuredWatchSlug),
    getStats(),
    getBrands(),
    getCategories(),
    getBestSellers(4),
    getProductsBySlugs(FRONTS),
    getArticles(),
  ]);
  // The watch that is taken apart: the one chosen in Admin, or the first featured one.
  const watch = house ?? (await getFeaturedProducts(1))[0];
  if (!watch) {
    return (
      <section className="dark-band flex min-h-[80svh] items-end pb-24 pt-[calc(var(--header-h)+6rem)]">
        <div className="shell">
          <h1 className="display display-lg">The catalogue is being prepared.</h1>
          <p className="lede mt-6">No watches are published yet. Please come back soon.</p>
        </div>
      </section>
    );
  }
  const pictured = Object.fromEntries(photographed.map((p) => [p.slug, p]));
  const lead = pictured[LEAD];

  return (
    <>
      <Hero watch={pictured[HERO]} stats={stats} />
      <Collections
        lead={lead}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name, productCount: c.productCount }))}
        requested={requested}
      />
      <Craft />
      <Maisons brands={brands.map((b) => ({ slug: b.slug, name: b.name, city: b.city, country: b.country, founded: b.founded }))} />
      <Inside
        watch={{ slug: watch.slug, name: `${watch.brand.name} ${watch.name}`, appearance: watch.appearance, caseDiameterMm: watch.caseDiameterMm, caption: dialCaption(watch) }}
        parts={PARTS.map(({ key, name, material }) => ({ key, name, material }))}
      />
      {photographed.length > 1 && <FaceToFace watches={photographed.map(facing)} rows={ROWS} />}
      <Journal articles={articles} />
    </>
  );
}
