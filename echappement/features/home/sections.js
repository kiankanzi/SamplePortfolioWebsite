import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Words } from "@/components/motion/words";
import { STARTS, startSrc } from "@/features/design/design";
import { PARTS } from "@/features/watch3d/parts";
import { plateSrc } from "@/features/watch3d/plates";
import { MOVEMENT_LABELS, formatDate, formatMm, formatPowerReserve, formatPrice, formatWaterResistance } from "@/lib/format";
import { CollectionGallery } from "./collection-gallery";
import { MaisonLedger } from "./maison-ledger";
import { WarmLink } from "@/components/ui/warm-link";

function More({ href, children }) {
  return (
    <Link href={href} className="group inline-flex min-h-11 shrink-0 items-center gap-3 text-sm text-ivory">
      <span className="link">{children}</span>
      <ArrowRight className="size-4 text-gold transition-transform duration-500 ease-[var(--ease-lux)] group-hover:translate-x-1" strokeWidth={1.5} aria-hidden />
    </Link>
  );
}

function Head({ id, title, more, children }) {
  return (
    <div className="sd-rise flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
      <div>
        <h2 id={id} className="display display-lg max-w-[16ch] text-balance">
          {title}
        </h2>
        {children && <p className="mt-6 max-w-lg text-ivory-dim">{children}</p>}
      </div>
      {more}
    </div>
  );
}

export function Philosophy() {
  return (
    <section aria-labelledby="philosophy" className="shell py-36 lg:py-64">
      <Words as="h2" id="philosophy" mode="lit" text="A mechanical watch is a small machine that keeps its own time. We think you should see how." className="display display-xl max-w-[19ch] text-pretty" />
      <div className="sd-rise mt-16 max-w-md lg:ml-auto lg:mr-[8%] lg:mt-24">
        <p className="lede">Every reference here comes with its calibre, its proportions and a model you can take apart. A client advisor answers each enquiry personally.</p>
        <div className="mt-8">
          <More href="/about">About the house</More>
        </div>
      </div>
    </section>
  );
}

export function Anatomy() {
  return (
    <section aria-labelledby="anatomy" className="relative isolate overflow-hidden pb-24 lg:flex lg:min-h-[max(100svh,52rem)] lg:items-center lg:py-32">
      <div className="relative -z-10 h-[62svh] lg:absolute lg:inset-x-0 lg:-inset-y-[8%] lg:h-auto">
        <Image src={plateSrc("anatomy")} alt="A diving watch drawn apart along its axis: crystal, bezel, dial, case and movement" fill sizes="(min-width: 1024px) 100vw, 170vw" className="sd-drift object-cover object-[72%_50%] lg:object-[42%_50%]" />
      </div>
      <div aria-hidden className="absolute inset-x-0 top-[38svh] -z-10 h-[24svh] bg-linear-to-t from-obsidian to-transparent lg:hidden" />
      <div className="shell w-full">
        <div className="lg:max-w-[34rem]">
          <h2 id="anatomy" className="display display-lg text-balance">
            Eleven parts, in the order you would meet them
          </h2>
          <ol className="mt-10 grid grid-cols-2 gap-x-8 border-t border-line lg:mt-14">
            {PARTS.map((part) => (
              <li key={part.key} className="border-b border-line">
                <Link href={`/anatomy#${part.key}`} className="block py-3 font-display text-lg leading-tight transition-colors duration-300 hover:text-gold-soft lg:text-xl">
                  {part.name}
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-8">
            <More href="/anatomy">What each part does</More>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Two invitations to use the site with your hands. */
export function Workshop() {
  return (
    <section aria-label="Try it yourself" className="shell grid gap-20 py-16 lg:grid-cols-12 lg:gap-16 lg:py-48">
      <div className="lg:col-span-7">
        <Link href="/complications" className="group block">
          <span className="sd-unveil relative block aspect-[4/5] overflow-hidden bg-ink sm:aspect-[4/3]">
            <Image src={plateSrc("complications")} alt="" fill sizes="(min-width: 1024px) 70vw, 150vw" className="object-cover object-[85%_50%] transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
          </span>
          <h2 className="display display-md mt-8 max-w-[18ch] text-balance transition-colors duration-300 group-hover:text-gold-soft">Work a tourbillon with your own hands</h2>
        </Link>
        <p className="mt-5 max-w-md text-ivory-dim">Five complications as instruments you can operate: chronograph, moon phase, second time zone, perpetual calendar and tourbillon.</p>
        <div className="mt-6">
          <More href="/complications">Open the complications</More>
        </div>
      </div>
      <div className="lg:col-span-5 lg:mt-56">
        <Link href="/design" className="group block">
          {/* One watch becomes six as the picture crosses the screen. */}
          <span className="flip relative block aspect-[4/5] overflow-hidden bg-surface">
            {STARTS.map((s, i) => (
              <span key={s.key} className="flip-frame absolute inset-0 bg-surface" style={{ "--i": i }}>
                <Image src={startSrc(s.key)} alt="" fill sizes="(min-width: 1024px) 38vw, 92vw" className="object-contain" />
              </span>
            ))}
          </span>
          <h2 className="display display-md mt-8 max-w-[16ch] text-balance transition-colors duration-300 group-hover:text-gold-soft">Then draw the watch you would wear</h2>
        </Link>
        <p className="mt-5 max-w-md text-ivory-dim">Choose the case, dial, hands and strap in live 3D. Keep it, share it, or show it to an advisor.</p>
        <div className="mt-6">
          <More href="/design">Design your own</More>
        </div>
      </div>
    </section>
  );
}

export function Maisons({ brands }) {
  const maisons = brands.map((b) => ({ slug: b.slug, name: b.name, city: b.city, country: b.country, founded: b.founded, image: plateSrc(`brand-${b.slug}`) }));
  return (
    <section aria-labelledby="maisons" className="shell py-28 lg:py-40">
      <Head id="maisons" title="Twelve houses, from Geneva to Tokyo" more={<More href="/brands">All maisons</More>} />
      <MaisonLedger maisons={maisons} />
    </section>
  );
}

export function Collections({ categories }) {
  return (
    <section aria-labelledby="collections" className="py-20 lg:py-0">
      <CollectionGallery
        title={
          <h2 id="collections" className="display display-md text-balance">
            Choose by what the watch is for
          </h2>
        }
        collections={categories.map((c) => ({ slug: c.slug, name: c.name, count: c.productCount, image: plateSrc(`collection-${c.slug}`) ?? c.preview[0]?.mainImage }))}
      />
    </section>
  );
}

export function BestSellers({ products }) {
  return (
    <section aria-labelledby="sellers" className="shell py-28 lg:py-40">
      <Head id="sellers" title="What clients ask for first" more={<More href="/watches?sort=best-selling">See every watch</More>} />
      <ul className="sd-cards mt-14 grid grid-cols-1 gap-x-6 gap-y-14 xs:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} sizes="(min-width: 1024px) 22vw, (min-width: 400px) 45vw, 90vw" />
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
      <g className="text-ivory">{draw(half)}</g>
      <g className="text-graphite">{draw(half * 0.82)}</g>
      <path d={`M25 25 L${25 - half * 0.38} ${25 - half * 0.24} M25 25 L${25 + half * 0.5} ${25 - half * 0.42}`} className="text-ivory-dim" />
      <rect x={25 - half} y={68 - thickness} width={diameter} height={thickness} rx={thickness * 0.3} className="text-gold" />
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
    <section aria-labelledby="compare" className="border-t border-line bg-ink py-28 lg:py-40">
      <div className="shell">
        <Head id="compare" title="Three answers to one question" more={<More href={`/compare?w=${list.map((p) => p.slug).join(",")}`}>Open the full comparison</More>}>
          Three {comparison.category.name.toLowerCase()} from three houses, drawn to the same scale.
        </Head>
        <div className="no-scrollbar mt-14 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
          <table className="w-full min-w-[42rem] table-fixed border-collapse text-left">
            <thead>
              <tr>
                <td className="w-[17%]" />
                {list.map((p) => (
                  <th key={p.id} scope="col" className="pb-10 pr-8 align-bottom font-normal">
                    <WarmLink href={`/watches/${p.slug}`} className="group block">
                      <ToScale diameter={p.caseDiameterMm} thickness={p.caseThicknessMm ?? 10} shape={p.appearance?.shape} />
                      <span className="mt-8 block text-xs text-muted">{p.brand.name}</span>
                      <span className="mt-1.5 block font-display text-xl leading-tight transition-colors duration-300 group-hover:text-gold-soft lg:text-2xl">{p.name}</span>
                    </WarmLink>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, get]) => (
                <tr key={label} className="border-t border-line">
                  <th scope="row" className="py-4 pr-6 text-sm font-normal text-muted">
                    {label}
                  </th>
                  {list.map((p) => (
                    <td key={p.id} className="num py-4 pr-8">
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
  const [lead, ...rest] = articles;
  if (!lead) return null;
  return (
    <section aria-labelledby="journal" className="shell py-28 lg:py-48">
      <Head id="journal" title="Notes from the bench" more={<More href="/journal">Read the journal</More>} />
      <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-16">
        <WarmLink href={`/journal/${lead.slug}`} className="group block lg:col-span-7">
          <span className="sd-unveil relative block aspect-[16/11] overflow-hidden bg-surface">
            <Image src={lead.coverImage} alt="" fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
          </span>
          <h3 className="display display-sm mt-7 max-w-[24ch] text-balance transition-colors duration-300 group-hover:text-gold-soft">{lead.title}</h3>
          <span className="mt-4 block max-w-xl text-ivory-dim">{lead.excerpt}</span>
        </WarmLink>
        <ul className="lg:col-span-5">
          {rest.slice(0, 4).map((a) => (
            <li key={a.id} className="border-t border-line last:border-b">
              <WarmLink href={`/journal/${a.slug}`} className="group grid grid-cols-[1fr_6.5rem] items-center gap-6 py-6">
                <span>
                  <span className="block text-xs text-muted">
                    {a.category}, {formatDate(a.publishedAt)}
                  </span>
                  <span className="mt-2 block font-display text-xl leading-snug transition-colors duration-300 group-hover:text-gold-soft">{a.title}</span>
                </span>
                <span className="relative block aspect-square overflow-hidden bg-surface">
                  <Image src={a.coverImage} alt="" fill sizes="110px" className="object-cover" />
                </span>
              </WarmLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
