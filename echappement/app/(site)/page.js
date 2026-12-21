import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getArticles, getBestSellers, getBrands, getCategories, getComparisonSet, getFeaturedProducts, getProduct, getStats } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import { PARTS } from "@/features/watch3d/parts";
import { HomeHero } from "@/features/home/home-hero";
import { ScrollFeature } from "@/features/home/scroll-feature";
import { ProductCard } from "@/components/product/product-card";
import {
  MOVEMENT_LABELS,
  dialCaption,
  formatDate,
  formatFrequency,
  formatMm,
  formatPowerReserve,
  formatPrice,
  formatWaterResistance,
} from "@/lib/format";

async function getHouseWatch(slug) {
  const watch = (await getProduct(slug)) ?? (await getFeaturedProducts(1))[0];
  return watch ? { ...watch, caption: dialCaption(watch) } : null;
}

function SectionHead({ index, eyebrow, title, children, link }) {
  return (
    <header className="grid gap-6 border-t border-line pt-6 lg:grid-cols-12">
      <p className="eyebrow text-muted lg:col-span-3">
        <span className="num mr-3 text-gold">{index}</span>
        {eyebrow}
      </p>
      <div className="lg:col-span-9">
        <h2 className="display display-lg max-w-4xl text-balance">{title}</h2>
        {children && <div className="mt-6 max-w-2xl text-ivory-dim">{children}</div>}
        {link && (
          <Link href={link.href} className="link mt-8 inline-flex items-center gap-2 text-sm text-ivory">
            {link.label} <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
    </header>
  );
}

function featureChapters(w) {
  return [
    {
      title: "A face built to be read",
      text: `A ${w.dialColor.toLowerCase()} dial under ${w.crystal.toLowerCase()}. Every marker and hand is shaped so the time can be read at a glance, in any light.`,
      facts: [
        ["Dial", w.dialColor],
        ["Crystal", w.crystal],
      ],
    },
    {
      title: "The case, in profile",
      text: `${formatMm(w.caseDiameterMm)} of ${w.caseMaterial.toLowerCase()}. Turn the watch on its side and the proportions show: the line of the lugs, the height of the bezel, the guard around the crown.`,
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
      <HomeHero
        watch={watch}
        stats={[
          ["maisons", stats.brands],
          ["references", stats.products],
          ["components", PARTS.length],
        ]}
      />

      {/* Philosophy */}
      <section aria-labelledby="philosophy" className="shell py-28 sm:py-40">
        <div className="grid gap-12 lg:grid-cols-12">
          <p className="eyebrow text-muted lg:col-span-3">
            <span className="num mr-3 text-gold">01</span>The house view
          </p>
          <div className="lg:col-span-9">
            <h2 id="philosophy" className="display display-lg max-w-5xl text-balance">
              A mechanical watch is a small machine that keeps its own time. We think you should see how.
            </h2>
            <div className="mt-14 grid gap-10 text-ivory-dim sm:grid-cols-3">
              <p>
                <span className="block font-display text-xl text-ivory">Explained, not decorated</span>
                <span className="mt-3 block text-sm">Every reference comes with its calibre, its proportions and an exploded view you can turn in your hand.</span>
              </p>
              <p>
                <span className="block font-display text-xl text-ivory">Chosen, not stocked</span>
                <span className="mt-3 block text-sm">Eight references from each of twelve maisons: the icons, and the quieter pieces that say as much about the house.</span>
              </p>
              <p>
                <span className="block font-display text-xl text-ivory">Advised, not sold</span>
                <span className="mt-3 block text-sm">A client advisor answers every order and enquiry personally, and arranges payment and insured delivery.</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <ScrollFeature
        watch={watch}
        chapters={featureChapters(watch)}
        stills={[
          { src: image("front"), alt: `${name}, the dial` },
          { src: image("side"), alt: `${name}, in profile` },
          { src: image("back"), alt: `${name}, the case back` },
          { src: "/editorial/anatomy-exploded.webp", alt: `${name}, every component separated` },
        ]}
      />

      {/* Anatomy */}
      <section aria-labelledby="anatomy" className="shell py-28 sm:py-40">
        <SectionHead index="02" eyebrow="Anatomy" title={<span id="anatomy">What is inside a watch, in the order you would meet it.</span>} link={{ href: "/anatomy", label: "Read the full anatomy" }} />
        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <div className="relative aspect-[4/3] bg-surface lg:col-span-7">
            <Image src="/editorial/anatomy-exploded.webp" alt={`${name} with its eleven components separated`} fill sizes="(min-width: 1024px) 56vw, 100vw" className="object-contain" />
          </div>
          <ol className="grid content-start gap-px bg-line sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {PARTS.map((part, i) => (
              <li key={part.key} className="bg-obsidian">
                <Link href={`/anatomy#${part.key}`} className="group flex items-baseline gap-4 py-3 pr-2">
                  <span className="num w-6 text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-lg group-hover:text-gold-soft">{part.name}</span>
                  <span className="ml-auto hidden text-right text-xs text-muted sm:inline">{part.short}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Maisons */}
      <section aria-labelledby="maisons" className="shell pb-28 sm:pb-40">
        <SectionHead index="03" eyebrow="The maisons" title={<span id="maisons">Twelve houses, from Geneva to Tokyo.</span>} link={{ href: "/brands", label: "All maisons" }} />
        <ul className="mt-14 border-b border-line">
          {brands.map((b) => (
            <li key={b.id} className="border-t border-line">
              <Link href={`/brands/${b.slug}`} className="group relative grid grid-cols-[1fr_auto] items-center gap-4 py-5 sm:grid-cols-12 sm:py-6">
                <span className="font-display text-3xl leading-none transition-colors group-hover:text-gold-soft sm:col-span-6 sm:text-5xl">{b.name}</span>
                <span className="hidden text-sm text-ivory-dim sm:col-span-3 sm:block">
                  {b.city ? `${b.city}, ` : ""}
                  {b.country} · {b.founded}
                </span>
                <span className="num text-right text-xs text-muted sm:col-span-3">{b.productCount} references</span>
                {b.signature?.mainImage && (
                  <span className="pointer-events-none absolute right-[22%] top-1/2 hidden aspect-square w-44 -translate-y-1/2 opacity-0 transition-opacity duration-500 group-hover:opacity-100 lg:block" aria-hidden>
                    <Image src={b.signature.mainImage} alt="" fill sizes="176px" className="object-contain" />
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Collections */}
      <section aria-labelledby="collections" className="pb-28 sm:pb-40">
        <div className="shell">
          <SectionHead index="04" eyebrow="Collections" title={<span id="collections">Choose by what the watch is for.</span>} />
        </div>
        <ul className="no-scrollbar mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] lg:mx-auto lg:grid lg:max-w-[104rem] lg:grid-cols-4 lg:gap-8 lg:overflow-visible">
          {categories.map((c) => (
            <li key={c.id} className="w-[72vw] shrink-0 snap-start xs:w-[60vw] sm:w-[40vw] lg:w-auto">
              <Link href={`/collections/${c.slug}`} className="group block">
                <div className="relative aspect-[4/5] bg-surface">
                  {c.preview[0] && (
                    <Image src={c.preview[0].mainImage} alt="" fill sizes="(min-width: 1024px) 22vw, 60vw" className="object-contain p-4 transition-transform duration-1000 ease-[var(--ease-lux)] group-hover:scale-[1.04]" />
                  )}
                </div>
                <p className="mt-5 flex items-baseline justify-between gap-4">
                  <span className="font-display text-2xl group-hover:text-gold-soft">{c.name}</span>
                  <span className="num text-xs text-muted">{c.productCount}</span>
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-ivory-dim">{c.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Best sellers */}
      <section aria-labelledby="sellers" className="shell pb-28 sm:pb-40">
        <SectionHead index="05" eyebrow="Most requested" title={<span id="sellers">The references clients ask for first.</span>} link={{ href: "/watches?sort=best-selling", label: "See every watch" }} />
        <ul className="mt-14 grid grid-cols-1 gap-x-6 gap-y-14 xs:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
          {bestSellers.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} sizes="(min-width: 1024px) 22vw, (min-width: 400px) 45vw, 90vw" />
            </li>
          ))}
        </ul>
      </section>

      {/* Comparison */}
      {comparison?.products.length > 1 && (
        <section aria-labelledby="compare" className="shell pb-28 sm:pb-40">
          <SectionHead
            index="06"
            eyebrow="Compare"
            title={<span id="compare">Same purpose, different answers.</span>}
            link={{ href: `/compare?w=${comparison.products.map((p) => p.slug).join(",")}`, label: "Open the full comparison" }}
          >
            Three {comparison.category.name.toLowerCase()} from three houses, measured the same way.
          </SectionHead>
          <div className="no-scrollbar mt-14 overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th scope="col" className="w-1/4 pb-6 align-bottom text-xs font-normal text-muted">
                    <span className="sr-only">Specification</span>
                  </th>
                  {comparison.products.map((p) => (
                    <th key={p.id} scope="col" className="pb-6 pr-6 align-bottom font-normal">
                      <Link href={`/watches/${p.slug}`} className="group block">
                        <span className="relative block aspect-square w-28 sm:w-36">
                          <Image src={p.mainImage} alt="" fill sizes="144px" className="object-contain" />
                        </span>
                        <span className="eyebrow mt-4 block text-muted">{p.brand.name}</span>
                        <span className="mt-1 block font-display text-xl group-hover:text-gold-soft">{p.name}</span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ["Diameter", (p) => formatMm(p.caseDiameterMm)],
                  ["Thickness", (p) => formatMm(p.caseThicknessMm)],
                  ["Water resistance", (p) => formatWaterResistance(p.waterResistanceM)],
                  ["Power reserve", (p) => formatPowerReserve(p.powerReserveHours)],
                  ["Movement", (p) => MOVEMENT_LABELS[p.movementType]],
                  ["Price", (p) => formatPrice(p.priceCents, p.currency)],
                ].map(([label, get]) => (
                  <tr key={label} className="border-t border-line">
                    <th scope="row" className="py-4 pr-6 text-xs font-normal text-muted">
                      {label}
                    </th>
                    {comparison.products.map((p) => (
                      <td key={p.id} className="num py-4 pr-6">
                        {get(p) ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Journal */}
      {articles.length > 0 && (
        <section aria-labelledby="journal" className="shell pb-28 sm:pb-40">
          <SectionHead index="07" eyebrow="Journal" title={<span id="journal">Notes from the bench.</span>} link={{ href: "/journal", label: "Read the journal" }} />
          <ul className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-3">
            {articles.slice(0, 3).map((a) => (
              <li key={a.id}>
                <Link href={`/journal/${a.slug}`} className="group block">
                  <div className="relative aspect-[16/10] bg-surface">
                    <Image src={a.coverImage} alt="" fill sizes="(min-width: 768px) 31vw, 100vw" className="object-contain transition-transform duration-1000 ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
                  </div>
                  <p className="eyebrow mt-6 text-muted">
                    {a.category} · {formatDate(a.publishedAt)}
                  </p>
                  <h3 className="mt-3 font-display text-2xl leading-tight group-hover:text-gold-soft">{a.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
