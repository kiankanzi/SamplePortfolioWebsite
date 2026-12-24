import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getArticles } from "@/services/catalog";
import { Words } from "@/components/motion/words";
import { articleCover } from "@/lib/article-cover";
import { formatDate } from "@/lib/format";
import { WarmLink } from "@/components/ui/warm-link";

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const article = await getArticle((await params).slug);
  if (!article) return { title: "Article not found" };
  return { title: article.title, description: article.excerpt, openGraph: { images: [{ url: articleCover(article).src }] } };
}

// Article bodies are plain text: paragraphs separated by blank lines, "## " for subheadings.
function Body({ text }) {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, i) => (block.startsWith("## ") ? <h2 key={i}>{block.slice(3)}</h2> : <p key={i}>{block}</p>));
}

async function Article({ params }) {
  const { slug } = await params;
  const [article, all] = await Promise.all([getArticle(slug), getArticles()]);
  if (!article) notFound();
  const cover = articleCover(article);
  const next = all[(all.findIndex((a) => a.slug === slug) + 1) % all.length];
  return (
    <article>
      <header className="shell pb-12 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
        <nav aria-label="Breadcrumb" className="text-xs text-stone">
          <Link href="/journal" className="link hover:text-ink">
            Journal
          </Link>
        </nav>
        <p className="eyebrow mt-10 text-stone">
          {article.category} · {article.readingMinutes} min read
        </p>
        <h1 className="display display-lg mt-5 max-w-5xl text-balance">
          <Words text={article.title} />
        </h1>
        <p className="lede mt-6 max-w-2xl">{article.excerpt}</p>
        <p className="mt-8 text-xs text-stone">
          By {article.author} · {formatDate(article.publishedAt)}
        </p>
      </header>
      <div className="shell">
        <div className="tile relative aspect-[16/10] lg:aspect-[2/1]">
          <Image src={cover.src} alt="" fill priority sizes="100vw" className={cover.fit} />
        </div>
      </div>
      <div className="shell py-20">
        <div className="prose-lux mx-auto max-w-2xl space-y-6">
          <Body text={article.body} />
        </div>
      </div>
      {next && next.slug !== slug && (
        <aside className="border-t border-line">
          <WarmLink href={`/journal/${next.slug}`} className="shell group flex flex-wrap items-end justify-between gap-6 py-16">
            <div>
              <p className="eyebrow text-stone">Next in the journal</p>
              <p className="display display-sm mt-4 max-w-2xl transition-colors group-hover:text-brass">{next.title}</p>
            </div>
            <span className="eyebrow text-ink-soft">Read <span className="inline-block transition-transform duration-300 ease-lux group-hover:translate-x-1" aria-hidden>→</span></span>
          </WarmLink>
        </aside>
      )}
    </article>
  );
}

export default function ArticlePage({ params }) {
  return (
    <Suspense fallback={<div className="min-h-[110svh]" />}>
      <Article params={params} />
    </Suspense>
  );
}
