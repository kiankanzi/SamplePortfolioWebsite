import { getArticles, getBestSellers, getBrands, getCategories, getComparisonSet, getFeaturedProducts, getProduct, getStats } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import { PARTS } from "@/features/watch3d/parts";
import { Cinema } from "@/features/home/cinema";
import { Anatomy, BestSellers, Collections, Comparison, Journal, Maisons, Philosophy, Workshop } from "@/features/home/sections";
import { MOVEMENT_LABELS, dialCaption, formatFrequency, formatMm, formatPowerReserve, formatWaterResistance } from "@/lib/format";

async function getHouseWatch(slug) {
  const watch = (await getProduct(slug)) ?? (await getFeaturedProducts(1))[0];
  return watch ? { ...watch, caption: dialCaption(watch) } : null;
}

// Mid-sentence wording that keeps names such as Oystersteel and Cyclops capitalised.
const inline = (s) => (/^(Oyster|Rolesor|Everose)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

function featureChapters(w) {
  return [
    {
      title: "A face built to be read",
      text: `A ${inline(w.dialColor)} dial under ${inline(w.crystal)}. Every marker and hand is shaped so the time can be read at a glance, in any light.`,
      facts: [
        ["Dial", w.dialColor],
        ["Crystal", w.crystal],
      ],
    },
    {
      title: "The case, in profile",
      text: `${formatMm(w.caseDiameterMm)} of ${inline(w.caseMaterial)}. Turn the watch on its side and the proportions show: the line of the lugs, the height of the bezel, the guard around the crown.`,
      facts: [
        ["Diameter", formatMm(w.caseDiameterMm)],
        ["Thickness", formatMm(w.caseThicknessMm)],
        ["Water resistance", formatWaterResistance(w.waterResistanceM)],
        ["Introduced", w.releaseYear],
      ],
    },
    {
      title: "The engine",
      text: `Calibre ${w.calibre}: ${MOVEMENT_LABELS[w.movementType].toLowerCase()}, regulated by a balance that swings back and forth several times a second for days on a single wind.`,
      facts: [
        ["Power reserve", formatPowerReserve(w.powerReserveHours)],
        ["Frequency", formatFrequency(w.frequencyVph)],
      ],
    },
    {
      title: "Eleven parts, one purpose",
      text: "Open it, and the watch becomes a diagram: crystal, bezel, hands, dial, case, crown, movement, gear train, balance, case back and bracelet. Each one has a job.",
      link: { href: `/viewer?watch=${w.slug}`, label: "Take it apart yourself" },
    },
  ];
}

export default async function HomePage() {
  const settings = await getSettings();
  const [watch, stats, brands, categories, bestSellers, comparison, articles] = await Promise.all([
    getHouseWatch(settings.featuredWatchSlug),
    getStats(),
    getBrands(),
    getCategories(),
    getBestSellers(4),
    getComparisonSet(3),
    getArticles(),
  ]);
  if (!watch) {
    return (
      <section className="shell pb-32 pt-[calc(var(--header-h)+6rem)]">
        <h1 className="display display-lg">The catalogue is being prepared.</h1>
        <p className="lede mt-6">No watches are published yet. Please come back soon.</p>
      </section>
    );
  }
  const name = `${watch.brand.name} ${watch.name}`;
  const image = (angle) => watch.images.find((i) => i.url.endsWith(`/${angle}.webp`))?.url ?? watch.mainImage;

  return (
    <>
      <Cinema
        watch={watch}
        stats={[
          ["maisons", stats.brands],
          ["references", stats.products],
          ["components", PARTS.length],
        ]}
        chapters={featureChapters(watch)}
        stills={[
          { src: image("front"), alt: `${name}, the dial` },
          { src: image("side"), alt: `${name}, in profile` },
          { src: image("back"), alt: `${name}, the case back` },
          { src: "/editorial/anatomy-exploded.webp", alt: `${name}, every component separated` },
        ]}
      />

      <Philosophy />
      <Anatomy />
      <Workshop />
      <Maisons brands={brands} />
      <Collections categories={categories} />
      <BestSellers products={bestSellers} />
      <Comparison comparison={comparison} />
      <Journal articles={articles} />
    </>
  );
}
