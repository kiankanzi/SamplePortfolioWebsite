import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Words } from "@/components/motion/words";
import { WarmLink } from "@/components/ui/warm-link";
import { STARTS, startSrc } from "@/features/design/design";
import { PARTS } from "@/features/watch3d/parts";
import { plateSrc } from "@/features/watch3d/plates";
import { MOVEMENT_LABELS, formatDate, formatMm, formatPowerReserve, formatPrice, formatWaterResistance } from "@/lib/format";
import { CollectionGallery } from "./collection-gallery";
import { MaisonLedger } from "./maison-ledger";

function More({ href, children, className = "" }) {
  return (
    <Link href={href} className={`link inline-flex items-center gap-2 text-sm text-ink ${className}`}>
      {children} <ArrowUpRight className="size-4" aria-hidden />
    </Link>
  );
}

// Every section opens the same way: a hairline, a small label, a light headline.
function SectionHead({ id, eyebrow, title, children, link }) {
  return (
    <header>
      <div aria-hidden className="sd-draw h-px bg-line-strong" />
      <div className="sd-rise grid gap-6 pt-6 lg:grid-cols-12">
        <p className="eyebrow text-stone lg:col-span-3">{eyebrow}</p>
        <div className="lg:col-span-9">
          <h2 id={id} className="display display-lg max-w-4xl text-balance">
            {title}
          </h2>
          {children && <div className="mt-6 max-w-2xl text-ink-soft">{children}</div>}
          {link && (
            <More href={link.href} className="mt-8">
              {link.label}
            </More>
          )}
        </div>
      </div>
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
    <section aria-labelledby="philosophy" className="shell py-28 sm:py-44">
      <div className="grid gap-12 lg:grid-cols-12">
        <p className="eyebrow text-stone lg:col-span-3">The house view</p>
        <div className="lg:col-span-9">
          <Words
            as="h2"
            id="philosophy"
            mode="lit"
            text="A mechanical watch is a small machine that keeps its own time. We think you should see how."
            className="display display-xl max-w-5xl text-pretty"
          />
          <div className="sd-cards mt-16 grid gap-x-10 gap-y-8 text-ink-soft sm:grid-cols-3 lg:mt-24">
            {VIEWS.map(([title, text]) => (
              <div key={title} className="border-t border-line pt-5">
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
    <section aria-labelledby="anatomy" className="shell pb-28 sm:pb-40">
      <SectionHead id="anatomy" eyebrow="Anatomy" title="What is inside a watch, in the order you would meet it." link={{ href: "/anatomy", label: "Read the full anatomy" }} />
      <div className="mt-16 grid gap-12 lg:grid-cols-12">
        <div className="tile sd-unveil relative aspect-[4/3] overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[38rem]">
          <Image
            src={plateSrc("anatomy")}
            alt="A diving watch drawn apart along its axis: crystal, bezel, dial, case and movement"
            fill
            sizes="(min-width: 1024px) 90vw, 170vw"
            className="sd-drift object-cover object-[82%_50%]"
          />
        </div>
        <ol className="sd-rise grid content-start gap-px bg-line sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          {PARTS.map((part, i) => (
            <li key={part.key} className="bg-paper">
              <Link href={`/anatomy#${part.key}`} className="group flex items-baseline gap-4 py-3 pr-2">
                <span className="num w-6 text-xs text-stone">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-lg transition-colors group-hover:text-brass">{part.name}</span>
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
    <section aria-label="Try it yourself" className="border-y border-line bg-linen">
      <div className="shell grid gap-16 py-24 sm:py-32 lg:grid-cols-12 lg:gap-12 lg:py-40">
        <div className="lg:col-span-7">
          <Link href="/complications" className="group block">
            <span className="tile sd-unveil relative block aspect-[4/5] overflow-hidden sm:aspect-[4/3]">
              <Image src={plateSrc("complications")} alt="" fill sizes="(min-width: 1024px) 70vw, 150vw" className="object-cover object-[85%_50%] transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
            </span>
            <span className="eyebrow mt-8 block text-stone">Complications</span>
            <h2 className="display display-md mt-3 max-w-[20ch] text-balance transition-colors duration-300 group-hover:text-brass">Work a tourbillon with your own hands</h2>
          </Link>
          <p className="mt-5 max-w-md text-ink-soft">Five complications as instruments you can operate: chronograph, moon phase, second time zone, perpetual calendar and tourbillon.</p>
          <More href="/complications" className="mt-7">
            Open the complications
          </More>
        </div>
        <div className="lg:col-span-5 lg:mt-44">
          <Link href="/design" className="group block">
            {/* One watch becomes six as the picture crosses the screen. */}
            <span className="flip tile relative block aspect-[4/5] overflow-hidden">
              {STARTS.map((s, i) => (
                <span key={s.key} className="flip-frame tile absolute inset-0" style={{ "--i": i }}>
                  <Image src={startSrc(s.key)} alt="" fill sizes="(min-width: 1024px) 38vw, 92vw" className="object-contain" />
                </span>
              ))}
            </span>
            <span className="eyebrow mt-8 block text-stone">Design your own</span>
            <h2 className="display display-md mt-3 max-w-[18ch] text-balance transition-colors duration-300 group-hover:text-brass">Then draw the watch you would wear</h2>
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
    <section aria-labelledby="maisons" className="shell py-28 sm:py-40">
      <SectionHead id="maisons" eyebrow="The maisons" title="Twelve houses, from Geneva to Tokyo." link={{ href: "/brands", label: "All maisons" }} />
      <MaisonLedger maisons={maisons} />
    </section>
  );
}

export function Collections({ categories }) {
  return (
    <section aria-labelledby="collections" className="pb-10 lg:pb-0">
      <CollectionGallery
        title={
          <>
            <p className="eyebrow text-stone">Collections</p>
            <h2 id="collections" className="display display-md mt-3 text-balance">
              Choose by what the watch is for.
            </h2>
          </>
        }
        collections={categories.map((c) => ({ slug: c.slug, name: c.name, count: c.productCount, image: plateSrc(`collection-${c.slug}`), fallback: c.preview[0]?.mainImage }))}
      />
    </section>
  );
}

export function BestSellers({ products }) {
  return (
    <section aria-labelledby="sellers" className="shell py-24 sm:py-36">
      <SectionHead id="sellers" eyebrow="Most requested" title="The references clients ask for first." link={{ href: "/watches?sort=best-selling", label: "See every watch" }} />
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
    <section aria-labelledby="compare" className="border-t border-line bg-linen py-24 sm:py-36">
      <div className="shell">
        <SectionHead id="compare" eyebrow="Compare" title="Same purpose, different answers." link={{ href: `/compare?w=${list.map((p) => p.slug).join(",")}`, label: "Open the full comparison" }}>
          Three {comparison.category.name.toLowerCase()} from three houses, drawn to the same scale.
        </SectionHead>
        <div className="no-scrollbar mt-14 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
          <table className="w-full min-w-[42rem] table-fixed border-collapse text-left text-sm">
            <thead>
              <tr>
                <td className="w-1/4" />
                {list.map((p) => (
                  <th key={p.id} scope="col" className="pb-8 pr-8 align-bottom font-normal">
                    <WarmLink href={`/watches/${p.slug}`} className="group block">
                      <ToScale diameter={p.caseDiameterMm} thickness={p.caseThicknessMm ?? 10} shape={p.appearance?.shape} />
                      <span className="eyebrow mt-7 block text-stone">{p.brand.name}</span>
                      <span className="mt-1 block font-display text-xl leading-tight transition-colors duration-300 group-hover:text-brass">{p.name}</span>
                    </WarmLink>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, get]) => (
                <tr key={label} className="border-t border-line">
                  <th scope="row" className="py-4 pr-6 font-normal text-stone">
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
  if (!articles.length) return null;
  return (
    <section aria-labelledby="journal" className="shell py-24 sm:py-36">
      <SectionHead id="journal" eyebrow="Journal" title="Notes from the bench." link={{ href: "/journal", label: "Read the journal" }} />
      <ul className="sd-cards mt-14 grid gap-x-8 gap-y-14 md:grid-cols-3">
        {articles.slice(0, 3).map((a) => (
          <li key={a.id}>
            <WarmLink href={`/journal/${a.slug}`} className="group block">
              <div className="tile relative aspect-[16/10] overflow-hidden">
                <Image src={a.coverImage} alt="" fill sizes="(min-width: 768px) 31vw, 100vw" className="object-contain transition-transform duration-1000 ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
              </div>
              <p className="eyebrow mt-6 text-stone">
                {a.category} · {formatDate(a.publishedAt)}
              </p>
              <h3 className="mt-3 font-display text-2xl leading-tight transition-colors duration-300 group-hover:text-brass">{a.title}</h3>
            </WarmLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
