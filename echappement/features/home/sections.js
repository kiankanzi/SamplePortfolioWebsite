import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { WarmLink } from "@/components/ui/warm-link";
import { STARTS, startSrc } from "@/features/design/design";
import { PARTS } from "@/features/watch3d/parts";
import { plateSrc } from "@/features/watch3d/plates";
import { MOVEMENT_LABELS, formatDate, formatMm, formatPowerReserve, formatPrice, formatWaterResistance } from "@/lib/format";
import { MaisonLedger } from "./maison-ledger";

function More({ href, children, className = "" }) {
  return (
    <Link href={href} className={`group/more -my-2 inline-flex shrink-0 items-center gap-2 py-2 font-display text-[0.9375rem] font-medium text-ink ${className}`}>
      <span className="link link-static">{children}</span>
      <ArrowRight className="size-4 transition-transform duration-300 ease-lux group-hover/more:translate-x-1" strokeWidth={1.5} aria-hidden />
    </Link>
  );
}

// A chapter opening: label and headline, with the way onward set opposite on wide screens.
function SectionHead({ id, eyebrow, title, children, link }) {
  return (
    <header className="sd-rise flex flex-col items-start gap-x-16 gap-y-7 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="eyebrow text-stone">{eyebrow}</p>
        <h2 id={id} className="display display-lg mt-4 max-w-4xl text-balance">
          {title}
        </h2>
        {children && <div className="mt-5 max-w-2xl text-ink-soft">{children}</div>}
      </div>
      {link && (
        <More href={link.href} className="lg:mb-0.5">
          {link.label}
        </More>
      )}
    </header>
  );
}

const VIEWS = [
  ["Explained, not decorated", "Every reference comes with its calibre, its proportions and an exploded view you can turn in your hand."],
  ["Chosen, not stocked", "Eight references from each of twelve maisons: the icons, and the quieter pieces that say as much about the house."],
  ["Advised, not sold", "A client advisor answers every order and enquiry personally, and arranges payment and insured delivery."],
];

export function Philosophy() {
  return (
    <section aria-labelledby="philosophy" className="shell py-24 sm:py-40">
      <div className="grid gap-12 lg:grid-cols-12">
        <p className="eyebrow text-stone lg:col-span-3">The house view</p>
        <div className="lg:col-span-9">
          <h2 id="philosophy" className="display display-xl max-w-5xl text-pretty">
            A mechanical watch is a small machine that keeps its own time. We think you should see how.
          </h2>
          <div className="mt-16 grid gap-x-10 gap-y-8 text-ink-soft sm:grid-cols-3 lg:mt-24">
            {VIEWS.map(([title, text]) => (
              <div key={title}>
                <h3 className="font-display text-xl font-medium text-ink">{title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Anatomy() {
  return (
    <section aria-labelledby="anatomy" className="shell pb-20 sm:pb-40">
      <SectionHead id="anatomy" eyebrow="Anatomy" title="What is inside a watch, in the order you would meet it." link={{ href: "/anatomy", label: "Read the full anatomy" }} />
      <div className="mt-16 grid gap-12 lg:grid-cols-12">
        <div className="tile relative aspect-[4/3] overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[38rem]">
          <Image
            src={plateSrc("anatomy")}
            alt="A diving watch drawn apart along its axis: crystal, bezel, dial, case and movement"
            fill
            sizes="(min-width: 1024px) 90vw, 170vw"
            className="object-cover object-[82%_50%]"
          />
        </div>
        <ol className="grid grid-cols-2 content-start gap-x-6 sm:gap-x-10 lg:col-span-5 lg:grid-cols-1">
          {PARTS.map((part, i) => (
            <li key={part.key} className="border-b border-line">
              <Link href={`/anatomy#${part.key}`} className="group flex items-baseline gap-3 py-3 sm:gap-4">
                <span className="num w-6 text-xs text-stone">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-base transition-[color,translate] sm:text-lg duration-300 ease-lux group-hover:translate-x-1 group-hover:text-brass">{part.name}</span>
                <span className="ml-auto hidden text-right text-xs text-stone sm:inline">{part.short}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* Two invitations to use the site with your hands. */
export function Workshop() {
  return (
    <section aria-label="Try it yourself" className="wash">
      <div className="shell grid gap-16 py-24 sm:py-40 lg:grid-cols-12 lg:gap-12 lg:py-48">
        <div className="lg:col-span-7">
          <Link href="/complications" className="group block">
            <span className="tile relative block aspect-[4/5] overflow-hidden sm:aspect-[4/3]">
              <Image src={plateSrc("complications")} alt="" fill sizes="(min-width: 1024px) 70vw, 150vw" className="zoom object-cover object-[85%_50%]" />
            </span>
            <span className="eyebrow mt-8 block text-stone">Complications</span>
            <h2 className="display display-md mt-3 max-w-[20ch] text-balance transition-colors group-hover:text-brass">Work a tourbillon with your own hands</h2>
          </Link>
          <p className="mt-5 max-w-md text-ink-soft">Five complications as instruments you can operate: chronograph, moon phase, second time zone, perpetual calendar and tourbillon.</p>
          <More href="/complications" className="mt-7">
            Open the complications
          </More>
        </div>
        <div className="lg:col-span-5 lg:mt-44">
          <Link href="/design" className="group block">
            {/* The same eleven parts, four ways. */}
            <span className="grid grid-cols-2 gap-3">
              {STARTS.slice(0, 4).map((d) => (
                <span key={d.key} className="tile relative aspect-[4/5]">
                  <Image src={startSrc(d.key)} alt="" fill sizes="(min-width: 1024px) 19vw, 46vw" className="object-contain" />
                </span>
              ))}
            </span>
            <span className="eyebrow mt-8 block text-stone">Design your own</span>
            <h2 className="display display-md mt-3 max-w-[18ch] text-balance transition-colors group-hover:text-brass">Then draw the watch you would wear</h2>
          </Link>
          <p className="mt-5 max-w-md text-ink-soft">Choose the case, dial, hands and strap in live 3D. Keep it, share it, or show it to an advisor.</p>
          <More href="/design" className="mt-7">
            Start a design
          </More>
        </div>
      </div>
    </section>
  );
}

export function Maisons({ brands }) {
  const maisons = brands.map((b) => ({ slug: b.slug, name: b.name, city: b.city, country: b.country, founded: b.founded, image: plateSrc(`brand-${b.slug}`) }));
  return (
    <section aria-labelledby="maisons" className="shell py-24 sm:py-40">
      <SectionHead id="maisons" eyebrow="The maisons" title="Twelve houses, from Geneva to Tokyo." link={{ href: "/brands", label: "All maisons" }} />
      <MaisonLedger maisons={maisons} />
    </section>
  );
}

// A strip to swipe on phones, a plain grid on wide screens.
export function Collections({ categories }) {
  return (
    <section aria-labelledby="collections" className="pb-10 lg:pb-16">
      <div className="shell">
        <SectionHead id="collections" eyebrow="Collections" title="Choose by what the watch is for." />
      </div>
      <ul className="no-scrollbar mt-10 flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto overscroll-x-contain px-[var(--gutter)] lg:shell lg:mt-14 lg:grid lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12 lg:overflow-visible">
        {categories.map((c) => {
          const plate = plateSrc(`collection-${c.slug}`);
          const src = plate ?? c.preview[0]?.mainImage;
          return (
            <li key={c.slug} className="w-[70vw] max-w-[20rem] shrink-0 snap-start lg:w-auto lg:max-w-none">
              <WarmLink href={`/collections/${c.slug}`} className="group block">
                <span className="tile relative block aspect-[4/5]">
                  {src && <Image src={src} alt="" fill sizes="(min-width: 1024px) 44vw, 124vw" className={`zoom ${plate ? "object-cover object-[80%_50%]" : "object-contain"}`} />}
                </span>
                <span className="mt-4 flex items-baseline justify-between gap-4">
                  <span className="font-display text-xl leading-tight transition-colors group-hover:text-brass lg:text-2xl">{c.name}</span>
                  <span className="num text-sm text-stone">{c.productCount}</span>
                </span>
              </WarmLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function BestSellers({ products }) {
  return (
    <section aria-labelledby="sellers" className="shell py-24 sm:py-36">
      <SectionHead id="sellers" eyebrow="Most requested" title="The references clients ask for first." link={{ href: "/watches?sort=best-selling", label: "See every watch" }} />
      <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-4">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} sizes="(min-width: 1024px) 23vw, 46vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}

// The watch from above and from the side. All drawings share one scale: 1 unit is 1 mm.
const outline = {
  round: (h) => <circle cx="25" cy="25" r={h} />,
  cushion: (h) => <rect x={25 - h} y={25 - h} width={h * 2} height={h * 2} rx={h * 0.45} />,
  octagon: (h) => <polygon points={Array.from({ length: 8 }, (_, i) => [25 + h * Math.cos((i + 0.5) * (Math.PI / 4)), 25 + h * Math.sin((i + 0.5) * (Math.PI / 4))].map((n) => n.toFixed(2)).join(",")).join(" ")} />,
  rectangle: (h) => <rect x={25 - h} y={25 - h * 1.32} width={h * 2} height={h * 2.64} rx={h * 0.08} />,
  tonneau: (h) => <path d={`M${25 - h * 0.78} ${25 - h * 1.2} H${25 + h * 0.78} Q${25 + h * 1.2} 25 ${25 + h * 0.78} ${25 + h * 1.2} H${25 - h * 0.78} Q${25 - h * 1.2} 25 ${25 - h * 0.78} ${25 - h * 1.2}Z`} />,
};

function ToScale({ diameter, thickness, shape }) {
  const half = diameter / 2;
  const draw = outline[shape] ?? outline.round;
  return (
    <svg viewBox="0 0 50 70" className="h-auto w-full max-w-[11rem]" fill="none" stroke="currentColor" strokeWidth="0.3" aria-hidden>
      <g className="text-ink">{draw(half)}</g>
      <g className="text-hush">{draw(half * 0.82)}</g>
      <path d={`M25 25 L${25 - half * 0.38} ${25 - half * 0.24} M25 25 L${25 + half * 0.5} ${25 - half * 0.42}`} className="text-ink-soft" />
      <rect x={25 - half} y={68 - thickness} width={diameter} height={thickness} rx={thickness * 0.3} className="text-brass" />
    </svg>
  );
}

const ROWS = [
  ["Diameter", (p) => formatMm(p.caseDiameterMm)],
  ["Thickness", (p) => formatMm(p.caseThicknessMm)],
  ["Water resistance", (p) => formatWaterResistance(p.waterResistanceM)],
  ["Power reserve", (p) => formatPowerReserve(p.powerReserveHours)],
  ["Movement", (p) => MOVEMENT_LABELS[p.movementType]],
  ["Price", (p) => formatPrice(p.priceCents, p.currency)],
];

export function Comparison({ comparison }) {
  const list = comparison?.products ?? [];
  if (list.length < 2) return null;
  return (
    <section aria-labelledby="compare" className="wash py-32 sm:py-44">
      <div className="shell">
        <SectionHead id="compare" eyebrow="Compare" title="Same purpose, different answers." link={{ href: `/compare?w=${list.map((p) => p.slug).join(",")}`, label: "Open the full comparison" }}>
          Three {comparison.category.name.toLowerCase()} from three houses, drawn to the same scale.
        </SectionHead>
        <div className="no-scrollbar mt-14 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
          <table className="w-full min-w-[34rem] table-fixed border-collapse text-left text-sm">
            <thead>
              <tr>
                <td className="w-[6.5rem] sm:w-1/4" />
                {list.map((p) => (
                  <th key={p.id} scope="col" className="pb-8 pr-5 align-bottom font-normal sm:pr-8">
                    <WarmLink href={`/watches/${p.slug}`} className="group block">
                      <ToScale diameter={p.caseDiameterMm} thickness={p.caseThicknessMm ?? 10} shape={p.appearance?.shape} />
                      <span className="eyebrow mt-7 block text-stone">{p.brand.name}</span>
                      <span className="mt-1 block font-display text-xl leading-tight transition-colors group-hover:text-brass">{p.name}</span>
                    </WarmLink>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, get]) => (
                <tr key={label} className="border-t border-line">
                  <th scope="row" className="py-4 pr-3 font-normal text-stone sm:pr-6">
                    {label}
                  </th>
                  {list.map((p) => (
                    <td key={p.id} className="num py-4 pr-5 sm:pr-8">
                      {get(p) ?? "Not published"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function Journal({ articles }) {
  if (!articles.length) return null;
  return (
    <section aria-labelledby="journal" className="shell py-24 sm:py-36">
      <SectionHead id="journal" eyebrow="Journal" title="Notes from the bench." link={{ href: "/journal", label: "Read the journal" }} />
      {/* One essay leads; the next two sit beside it. */}
      <ul className="mt-14 grid gap-x-10 gap-y-12 lg:grid-cols-12 lg:grid-rows-2 lg:gap-x-14 lg:gap-y-10">
        {articles.slice(0, 3).map((a, i) => (
          <li key={a.id} className={i === 0 ? "lg:col-span-7 lg:row-span-2" : "lg:col-span-5"}>
            <WarmLink href={`/journal/${a.slug}`} className={`group block ${i === 0 ? "" : "lg:grid lg:h-full lg:grid-cols-2 lg:items-center lg:gap-7"}`}>
              <div className="tile relative aspect-[16/10]">
                <Image src={a.coverImage} alt="" fill sizes={i === 0 ? "(min-width: 1024px) 56vw, 100vw" : "(min-width: 1024px) 20vw, 100vw"} className="zoom object-contain" />
              </div>
              <div>
                <p className={`eyebrow mt-5 text-stone ${i === 0 ? "" : "lg:mt-0"}`}>
                  {a.category} · {formatDate(a.publishedAt)}
                </p>
                <h3 className={`mt-2.5 text-pretty font-display leading-tight transition-colors group-hover:text-brass ${i === 0 ? "text-2xl lg:text-3xl" : "text-2xl"}`}>{a.title}</h3>
              </div>
            </WarmLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
