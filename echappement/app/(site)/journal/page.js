import Image from "next/image";
import { PageIntro } from "@/components/layout/page-intro";
import { getArticles } from "@/services/catalog";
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
      <PageIntro plate="journal" eyebrow="Journal" title="Notes from the bench" lede="Essays on how movements work, how cases are made, and what to look for." crumbs={[{ label: "Home", href: "/" }, { label: "Journal" }]} />
      {lead && (
        <section className="shell border-t border-line pt-12">
          <WarmLink href={`/journal/${lead.slug}`} className="group grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="sd-unveil relative aspect-[16/10] overflow-hidden bg-surface lg:col-span-7">
              <Image src={lead.coverImage} alt="" fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-contain transition-transform duration-1000 ease-[var(--ease-lux)] group-hover:scale-[1.02]" />
            </div>
            <div className="lg:col-span-5">
              <p className="eyebrow text-muted">
                {lead.category} · {lead.readingMinutes} min read
              </p>
              <h2 className="display display-md mt-5 text-balance group-hover:text-gold-soft">{lead.title}</h2>
              <p className="mt-5 text-ivory-dim">{lead.excerpt}</p>
              <p className="mt-6 text-xs text-muted">
                {lead.author} · {formatDate(lead.publishedAt)}
              </p>
            </div>
          </WarmLink>
        </section>
      )}
      <section className="shell py-24">
        <ul className="sd-cards grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <li key={a.id}>
              <WarmLink href={`/journal/${a.slug}`} className="group block">
                <div className="relative aspect-[16/10] bg-surface">
                  <Image src={a.coverImage} alt="" fill sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw" className="object-contain transition-transform duration-1000 ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
                </div>
                <p className="eyebrow mt-6 text-muted">
                  {a.category} · {a.readingMinutes} min read
                </p>
                <h2 className="mt-3 font-display text-2xl leading-tight group-hover:text-gold-soft">{a.title}</h2>
                <p className="mt-3 text-sm text-ivory-dim">{a.excerpt}</p>
              </WarmLink>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
