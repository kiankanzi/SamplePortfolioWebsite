import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getArticles, getBestSellers, getBrands, getCategories, getComparisonSet, getFeaturedProducts, getProduct, getStats } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import { PARTS } from "@/features/watch3d/parts";
import { HomeHero } from "@/features/home/home-hero";
import { ScrollFeature } from "@/features/home/scroll-feature";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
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

// A chapter opening: label and headline, with the way onward set opposite on wide screens.
function SectionHead({ eyebrow, title, children, link }) {
  return (
    <Reveal as="header" className="flex flex-col items-start gap-x-16 gap-y-7 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="eyebrow text-stone">{eyebrow}</p>
        <h2 className="display display-lg mt-4 max-w-4xl text-balance">{title}</h2>
        {children && <div className="mt-5 max-w-2xl text-ink-soft">{children}</div>}
      </div>
      {link && (
        <Link href={link.href} className="group -my-2 inline-flex shrink-0 items-center gap-2 py-2 font-display text-[0.9375rem] font-medium text-ink lg:mb-0.5">
          <span className="link link-static">{link.label}</span>
          <ArrowRight className="size-4 transition-transform duration-300 ease-lux group-hover:translate-x-1" strokeWidth={1.5} aria-hidden />
        </Link>
      )}
    </Reveal>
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
      <section aria-labelledby="philosophy" className="shell py-24 sm:py-36 lg:pb-28">
        <Reveal className="grid gap-x-12 gap-y-5 lg:grid-cols-12">
          <p className="eyebrow text-stone lg:col-span-3 lg:pt-3">The house view</p>
          <div className="lg:col-span-9">
            <h2 id="philosophy" className="display display-lg max-w-5xl text-balance">
              A mechanical watch is a small machine that keeps its own time. We think you should see how.
            </h2>
            <div className="mt-14 grid gap-x-12 gap-y-9 text-ink-soft sm:grid-cols-3">
              <p>
                <span className="block font-display text-xl font-medium text-ink">Explained, not decorated</span>
                <span className="mt-3 block text-[0.9375rem] leading-relaxed">Every reference comes with its calibre, its proportions and an exploded view you can turn in your hand.</span>
              </p>
              <p>
                <span className="block font-display text-xl font-medium text-ink">Chosen, not stocked</span>
                <span className="mt-3 block text-[0.9375rem] leading-relaxed">Eight references from each of twelve maisons: the icons, and the quieter pieces that say as much about the house.</span>
              </p>
              <p>
                <span className="block font-display text-xl font-medium text-ink">Advised, not sold</span>
                <span className="mt-3 block text-[0.9375rem] leading-relaxed">A client advisor answers every order and enquiry personally, and arranges payment and insured delivery.</span>
              </p>
            </div>
          </div>
        </Reveal>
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
      <section aria-labelledby="anatomy" className="shell py-24 sm:py-36">
        <SectionHead eyebrow="Anatomy" title={<span id="anatomy">What is inside a watch, in the order you would meet it.</span>} link={{ href: "/anatomy", label: "Read the full anatomy" }} />
        <div className="mt-12 grid items-center gap-x-12 gap-y-8 lg:mt-8 lg:grid-cols-12">
          <Reveal className="stage stage-fade relative -mx-[var(--gutter)] aspect-[4/3] lg:col-span-7 lg:mr-0">
            <Image src="/editorial/anatomy-exploded.webp" alt={`${name} with its eleven components separated`} fill sizes="(min-width: 1024px) 56vw, 100vw" className="object-contain" />
          </Reveal>
          <ol className="grid content-start gap-x-10 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {PARTS.map((part, i) => (
              <li key={part.key} className="border-b border-line">
                <Link href={`/anatomy#${part.key}`} className="group flex items-baseline gap-4 py-3">
                  <span className="num w-6 text-xs text-stone">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-lg transition-[color,translate] duration-300 ease-lux group-hover:translate-x-1 group-hover:text-brass">{part.name}</span>
                  <span className="ml-auto hidden text-right text-xs text-stone sm:inline">{part.short}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Maisons */}
      <section aria-labelledby="maisons" className="shell pb-24 sm:pb-36">
        <SectionHead eyebrow="The maisons" title={<span id="maisons">Twelve houses, from Geneva to Tokyo.</span>} link={{ href: "/brands", label: "All maisons" }} />
        <ul className="group/list mt-12 lg:mt-16">
          {brands.map((b) => (
            <li key={b.id} className="border-b border-line">
              <Link href={`/brands/${b.slug}`} className="group relative grid grid-cols-[1fr_auto] items-center gap-4 py-5 transition-opacity duration-300 sm:grid-cols-12 sm:py-6 lg:group-hover/list:opacity-45 lg:hover:opacity-100!">
                <span className="font-display text-3xl font-light leading-none tracking-tight transition-[color,translate] duration-300 ease-lux group-hover:translate-x-2 group-hover:text-brass sm:col-span-6 sm:text-5xl">{b.name}</span>
                <span className="hidden text-sm text-ink-soft sm:col-span-3 sm:block">
                  {b.city ? `${b.city}, ` : ""}
                  {b.country} · {b.founded}
                </span>
                <span className="num text-right text-xs text-stone sm:col-span-3">{b.productCount} references</span>
                {b.signature?.mainImage && (
                  <span className="pointer-events-none absolute right-[22%] top-1/2 hidden aspect-square w-44 -translate-y-1/2 scale-95 opacity-0 transition-[opacity,scale] duration-300 ease-lux group-hover:scale-100 group-hover:opacity-100 lg:block" aria-hidden>
                    <Image src={b.signature.mainImage} alt="" fill sizes="176px" className="object-contain" />
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Collections */}
      <section aria-labelledby="collections" className="wash py-28 sm:py-40">
        <div className="shell">
          <SectionHead eyebrow="Collections" title={<span id="collections">Choose by what the watch is for.</span>} />
        </div>
        <Reveal as="ul" className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] lg:mx-auto lg:grid lg:max-w-[104rem] lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14 lg:overflow-visible">
          {categories.map((c) => (
            <li key={c.id} className="w-[72vw] shrink-0 snap-start xs:w-[60vw] sm:w-[40vw] lg:w-auto">
              <Link href={`/collections/${c.slug}`} className="group block">
                <div className="tile relative aspect-[4/5]">
                  {c.preview[0] && (
                    <Image src={c.preview[0].mainImage} alt="" fill sizes="(min-width: 1024px) 22vw, 60vw" className="zoom object-contain" />
                  )}
                </div>
                <p className="mt-5 flex items-baseline justify-between gap-4">
                  <span className="font-display text-2xl transition-colors group-hover:text-brass">{c.name}</span>
                  <span className="num text-xs text-stone">{c.productCount}</span>
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{c.description}</p>
              </Link>
            </li>
          ))}
        </Reveal>
      </section>

      {/* Best sellers */}
      <section aria-labelledby="sellers" className="shell pb-24 pt-8 sm:pb-36">
        <SectionHead eyebrow="Most requested" title={<span id="sellers">The references clients ask for first.</span>} link={{ href: "/watches?sort=best-selling", label: "See every watch" }} />
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-4">
          {bestSellers.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 50}>
              <ProductCard product={p} sizes="(min-width: 1024px) 23vw, 46vw" />
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Comparison */}
      {comparison?.products.length > 1 && (
        <section aria-labelledby="compare" className="shell pb-24 sm:pb-36">
          <SectionHead
            eyebrow="Compare"
            title={<span id="compare">Same purpose, different answers.</span>}
            link={{ href: `/compare?w=${comparison.products.map((p) => p.slug).join(",")}`, label: "Open the full comparison" }}
          >
            Three {comparison.category.name.toLowerCase()} from three houses, measured the same way.
          </SectionHead>
          <Reveal className="no-scrollbar -mx-[var(--gutter)] mt-12 overflow-x-auto px-[var(--gutter)]">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th scope="col" className="w-1/4 pb-6 align-bottom text-xs font-normal text-stone">
                    <span className="sr-only">Specification</span>
                  </th>
                  {comparison.products.map((p) => (
                    <th key={p.id} scope="col" className="pb-6 pr-6 align-bottom font-normal">
                      <Link href={`/watches/${p.slug}`} className="group block">
                        <span className="tile relative block aspect-square w-28 sm:w-36">
                          <Image src={p.mainImage} alt="" fill sizes="144px" className="zoom object-contain" />
                        </span>
                        <span className="eyebrow mt-4 block text-stone">{p.brand.name}</span>
                        <span className="mt-1 block font-display text-xl transition-colors group-hover:text-brass">{p.name}</span>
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
                    <th scope="row" className="py-4 pr-6 text-xs font-normal text-stone">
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
          </Reveal>
        </section>
      )}

      {/* Journal */}
      {articles.length > 0 && (
        <section aria-labelledby="journal" className="shell pb-24 sm:pb-36">
          <SectionHead eyebrow="Journal" title={<span id="journal">Notes from the bench.</span>} link={{ href: "/journal", label: "Read the journal" }} />
          {/* One essay leads; the next two sit beside it. */}
          <ul className="mt-12 grid gap-x-10 gap-y-12 lg:grid-cols-12 lg:grid-rows-2 lg:gap-x-14 lg:gap-y-10">
            {articles.slice(0, 3).map((a, i) => (
              <Reveal as="li" key={a.id} delay={i * 50} className={i === 0 ? "lg:col-span-7 lg:row-span-2" : "lg:col-span-5"}>
                <Link href={`/journal/${a.slug}`} className={`group block ${i === 0 ? "" : "lg:grid lg:h-full lg:grid-cols-2 lg:items-center lg:gap-7"}`}>
                  <div className="tile relative aspect-[16/10]">
                    <Image src={a.coverImage} alt="" fill sizes={i === 0 ? "(min-width: 1024px) 56vw, 100vw" : "(min-width: 1024px) 20vw, 100vw"} className="zoom object-contain" />
                  </div>
                  <div>
                    <p className={`eyebrow mt-5 text-stone ${i === 0 ? "" : "lg:mt-0"}`}>
                      {a.category} · {formatDate(a.publishedAt)}
                    </p>
                    <h3 className={`mt-2.5 text-pretty font-display leading-tight transition-colors group-hover:text-brass ${i === 0 ? "text-2xl lg:text-3xl" : "text-2xl"}`}>{a.title}</h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
