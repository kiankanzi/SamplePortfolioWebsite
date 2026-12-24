import Image from "next/image";
import { getArticles } from "@/services/catalog";
import { PageIntro } from "@/components/layout/page-intro";
import { formatDate } from "@/lib/format";
import { WarmLink } from "@/components/ui/warm-link";

export const metadata = {
  title: "Journal",
  description: "Essays on watchmaking: how movements work, how cases are made, and what to look for.",
};

export default async function JournalPage() {
  const [lead, ...rest] = await getArticles();
  return (
    <>
      <PageIntro plate="journal" short eyebrow="Journal" title="Notes from the bench" lede="How movements work, what materials do, and how to read a dial before you buy." crumbs={[{ label: "Home", href: "/" }, { label: "Journal" }]} />
      {lead && (
        <section className="shell pt-14 lg:pt-20">
          <WarmLink href={`/journal/${lead.slug}`} className="group grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="relative aspect-[16/10] tile lg:col-span-7">
              <Image src={lead.coverImage} alt="" fill priority sizes="(min-width: 1024px) 58vw, 100vw" className="object-contain transition-transform duration-1000 ease-[var(--ease-lux)] group-hover:scale-[1.02]" />
            </div>
            <div className="lg:col-span-5">
              <p className="eyebrow text-stone">
                {lead.category} · {lead.readingMinutes} min read
              </p>
              <h2 className="display display-md mt-5 text-balance group-hover:text-brass">{lead.title}</h2>
              <p className="mt-5 text-ink-soft">{lead.excerpt}</p>
              <p className="mt-6 text-xs text-stone">
                {lead.author} · {formatDate(lead.publishedAt)}
              </p>
            </div>
          </WarmLink>
        </section>
      )}
      <section className="shell py-24">
        <ul className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <li key={a.id}>
              <WarmLink href={`/journal/${a.slug}`} className="group block">
                <div className="relative aspect-[16/10] tile">
                  <Image src={a.coverImage} alt="" fill sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw" className="object-contain transition-transform duration-1000 ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
                </div>
                <p className="eyebrow mt-6 text-stone">
                  {a.category} · {a.readingMinutes} min read
                </p>
                <h2 className="mt-3 font-display text-2xl leading-tight group-hover:text-brass">{a.title}</h2>
                <p className="mt-3 text-sm text-ink-soft">{a.excerpt}</p>
              </WarmLink>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
