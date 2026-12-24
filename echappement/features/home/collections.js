import Image from "next/image";
import { TiltedCard, TiltedCardLayer } from "@/components/react-bits/tilted-card";
import { Rise } from "@/components/motion/scroll";
import { WarmLink } from "@/components/ui/warm-link";
import { CompareToggle } from "@/components/product/compare-toggle";
import { WishlistButton } from "@/components/product/wishlist-button";
import { formatPrice } from "@/lib/format";
import { More } from "./parts";
import { COLLECTION_WATCH, front, photo } from "./photos";

/*
  One watch leads and breaks out of its section into the opening above; three collections
  follow it, each in a frame of its own size; the rest are a line of text, and the most
  requested references a short list with prices.
*/
export function Collections({ lead, categories, requested }) {
  const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const [dress, chrono, integrated] = ["dress", "chronographs", "integrated-bracelet"].map((s) => bySlug[s]);
  const rest = categories.filter((c) => !COLLECTION_WATCH[c.slug]);
  return (
    <section id="collections" aria-labelledby="collections-title" className="relative z-10 scroll-mt-0 bg-paper pb-24 lg:pb-36">
      <div className="shell grid grid-cols-12 gap-x-4 sm:gap-x-6">
        <Rise group className="order-2 col-span-12 mt-10 lg:order-1 lg:col-span-4 lg:mt-0 lg:pt-28">
          <p className="kicker text-stone">Collections</p>
          <h2 id="collections-title" className="display display-lg mt-5 max-w-[9ch] text-balance max-lg:max-w-[13ch]">
            Chosen by what they are for
          </h2>
          <p className="mt-6 max-w-[21rem] text-pretty text-ink-soft">For depth, for distance or for dinner: every reference is filed under the life it was drawn for.</p>
          <More href="/watches" className="mt-5">
            Browse all watches
          </More>
        </Rise>

        {lead && (
          <div className="relative order-1 col-span-12 lg:order-2 lg:col-span-5">
            <Arc />
            <TiltedCard amplitude={6} className="relative mx-auto -mt-12 w-[74%] max-w-[23rem] sm:-mt-28 lg:-mt-32 lg:w-full lg:max-w-[33rem]">
              <TiltedCardLayer depth={46}>
                <Image src={photo("lead")} alt={`${lead.brand.name} ${lead.name}`} width={939} height={1259} sizes="(min-width: 1024px) 33rem, 74vw" quality={80} className="h-auto w-full" />
              </TiltedCardLayer>
            </TiltedCard>
            <div className="relative mt-6 flex items-end justify-between gap-6 lg:mx-auto lg:mt-8 lg:max-w-[30rem]">
              <WarmLink href={`/watches/${lead.slug}`} className="group min-w-0">
                <span className="text-sm text-stone">{lead.brand.name}</span>
                <span className="block font-display text-2xl leading-tight transition-colors group-hover:text-brass sm:text-3xl">{lead.name}</span>
                <span className="num mt-1 block text-[0.9375rem] text-ink-soft">{formatPrice(lead.priceCents, lead.currency)}</span>
              </WarmLink>
              <div className="flex shrink-0 items-center gap-1">
                <CompareToggle slug={lead.slug} name={lead.name} />
                <WishlistButton product={{ id: lead.id, name: lead.name }} />
              </div>
            </div>
          </div>
        )}

        {dress && (
          <Rise from="right" className="order-3 col-span-6 mt-14 lg:col-span-3 lg:mt-28">
            <Frame category={dress} className="aspect-[5/8] sm:aspect-[4/5] lg:aspect-[3/4.4]" picture="inset-x-[8%] bottom-[3%] top-[22%] sm:inset-y-[6%]" sizes="(min-width: 1024px) 22vw, 46vw" />
          </Rise>
        )}
        {integrated && (
          <Rise className="order-4 col-span-6 mt-14 lg:col-span-4 lg:mt-24">
            <Frame category={integrated} className="aspect-[5/8] sm:aspect-[4/5] lg:aspect-square" picture="inset-x-[8%] bottom-[3%] top-[22%] sm:inset-x-[14%] sm:-bottom-[22%] sm:top-[9%]" sizes="(min-width: 1024px) 30vw, 46vw" />
          </Rise>
        )}
        {chrono && (
          <Rise delay={0.08} className="order-5 col-span-12 mt-4 sm:mt-6 lg:col-span-8 lg:mt-24">
            <Frame
              category={chrono}
              className="aspect-[4/3] sm:aspect-[2/1] lg:aspect-auto lg:h-full"
              picture="-right-[6%] -top-[34%] h-[168%] w-[78%] max-sm:-right-[30%] max-sm:-top-[14%] max-sm:h-[150%] max-sm:w-[100%]"
              sizes="(min-width: 1024px) 46vw, 92vw"
            />
          </Rise>
        )}
      </div>

      <div className="shell mt-20 grid gap-x-6 gap-y-16 lg:mt-28 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h3 className="text-sm text-stone">Also filed under</h3>
          <p className="mt-5 font-display text-[1.75rem] leading-[1.35] sm:text-4xl sm:leading-[1.35]">
            {rest.map((c, i) => (
              <span key={c.slug}>
                <WarmLink href={`/collections/${c.slug}`} className="link whitespace-nowrap transition-colors hover:text-brass">
                  {c.name}
                </WarmLink>
                <span className="num ml-1.5 align-super font-sans text-xs text-stone">{c.productCount}</span>
                {i < rest.length - 1 ? ", " : ""}
              </span>
            ))}
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="flex items-baseline justify-between gap-6">
            <h3 className="text-sm text-stone">Most requested</h3>
            <More href="/watches?sort=best-selling" className="-my-2.5">
              See the ranking
            </More>
          </div>
          <ul className="mt-5 border-b border-line">
            {requested.map((p) => (
              <li key={p.id} className="border-t border-line">
                <WarmLink href={`/watches/${p.slug}`} className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-x-4 py-2.5 sm:gap-x-6">
                  <span className="tile block rounded-md">
                    <Image src={p.mainImage} alt="" width={112} height={140} sizes="96px" className="h-auto w-full transition-transform duration-300 ease-lux group-hover:scale-105" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.8125rem] text-stone">{p.brand.name}</span>
                    <span className="block font-display text-xl leading-tight transition-colors group-hover:text-brass sm:text-2xl">{p.name}</span>
                  </span>
                  <span className="num text-[0.9375rem]">{formatPrice(p.priceCents, p.currency)}</span>
                </WarmLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Frame({ category, className, picture, sizes }) {
  return (
    <WarmLink href={`/collections/${category.slug}`} className={`tile group relative block ${className}`}>
      <span className={`absolute ${picture}`}>
        <Image src={front(COLLECTION_WATCH[category.slug])} alt="" fill sizes={sizes} quality={80} className="object-contain transition-[scale,translate] duration-700 ease-lux [@media(hover:hover)]:group-hover:-translate-y-1.5 [@media(hover:hover)]:group-hover:scale-[1.025]" />
      </span>
      <span className="absolute left-4 top-4 max-w-[9ch] font-display text-[1.375rem] leading-[1.1] sm:left-6 sm:top-6 sm:max-w-none sm:text-[1.75rem]">
        {category.name}
        <span className="num ml-1.5 align-super font-sans text-xs text-stone">{category.productCount}</span>
      </span>
    </WarmLink>
  );
}

// A thin circle struck from the lead watch: it runs up into the opening and ties the two together.
function Arc() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute left-1/2 top-[34%] w-[128%] -translate-x-[58%] -translate-y-1/2 overflow-visible text-champagne max-lg:hidden" fill="none">
      <circle cx="50" cy="50" r="49.8" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
