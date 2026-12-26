import Image from "next/image";
import { Drift, Rise } from "@/components/motion/scroll";
import { WarmLink } from "@/components/ui/warm-link";
import { articleCover } from "@/lib/article-cover";
import { formatDate } from "@/lib/format";
import { More } from "./parts";

/* One essay opens like a magazine spread, its picture off the left edge; the next ones follow as a contents page. */
export function Journal({ articles }) {
  const [lead, ...more] = articles;
  if (!lead) return null;
  return (
    <section aria-labelledby="journal-title" className="grid gap-y-14 pb-24 lg:grid-cols-12 lg:pb-36">
      <WarmLink href={`/journal/${lead.slug}`} className="group relative block overflow-hidden lg:col-span-7">
        <span className="relative block aspect-[5/4] overflow-hidden bg-linen lg:aspect-auto lg:h-full lg:min-h-[46rem]">
          <Drift by={5} className="absolute inset-x-0 -inset-y-[6%]">
            <Image src={articleCover(lead).src} alt="" fill sizes="(min-width: 1024px) 62vw, 130vw" quality={80} className="zoom object-cover" />
          </Drift>
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-[85%] bg-linear-to-t from-[#151513] from-10% via-[#151513]/70 via-50% to-transparent" />
        </span>
        <span className="dark-band absolute inset-x-0 bottom-0 block !bg-transparent px-[var(--gutter)] pb-8 lg:pb-12">
          <span className="block text-[0.8125rem] text-ink">
            {lead.category}, {formatDate(lead.publishedAt)}
          </span>
          <span className="display display-md mt-3 block max-w-[18ch] text-balance">{lead.title}</span>
          <span className="mt-4 hidden max-w-md text-[0.9375rem] text-ink-soft sm:block">{lead.excerpt}</span>
        </span>
      </WarmLink>
      <div className="px-[var(--gutter)] lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:pb-2 lg:pl-16 lg:pt-28 xl:pl-24">
        <Rise group>
          <p className="kicker text-stone">Journal</p>
          <h2 id="journal-title" className="display display-lg mt-5 max-w-[11ch] text-balance">
            Notes from the bench
          </h2>
          <p className="mt-6 max-w-[24rem] text-ink-soft">Essays on how watches are made, tested and looked after, written to be read in one sitting.</p>
        </Rise>
        <div className="mt-10 lg:mt-16">
          <ul className="border-b border-line">
            {more.slice(0, 4).map((a) => (
              <li key={a.id} className="border-t border-line">
                <WarmLink href={`/journal/${a.slug}`} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 py-5">
                  <span>
                    <span className="block font-display text-[1.375rem] leading-tight text-pretty transition-colors group-hover:text-brass sm:text-2xl">{a.title}</span>
                    <span className="num mt-1.5 block text-[0.8125rem] text-stone">
                      {a.category}, {a.readingMinutes} min
                    </span>
                  </span>
                  <span className="relative block h-16 w-20 overflow-hidden rounded-control bg-linen">
                    <Image src={articleCover(a).src} alt="" fill sizes="96px" className="zoom object-cover" />
                  </span>
                </WarmLink>
              </li>
            ))}
          </ul>
          <More href="/journal" className="mt-6">
            Read the journal
          </More>
        </div>
      </div>
    </section>
  );
}
