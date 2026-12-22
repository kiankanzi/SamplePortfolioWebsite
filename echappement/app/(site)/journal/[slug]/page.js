import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Words } from "@/components/motion/words";
import { notFound } from "next/navigation";
import { getArticle, getArticles } from "@/services/catalog";
import { formatDate } from "@/lib/format";
import { WarmLink } from "@/components/ui/warm-link";

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const article = await getArticle((await params).slug);
  if (!article) return { title: "Article not found" };
  return { title: article.title, description: article.excerpt, openGraph: { images: [{ url: article.coverImage }] } };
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
  const next = all[(all.findIndex((a) => a.slug === slug) + 1) % all.length];
  return (
    <article>
      <header className="shell pb-12 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <Link href="/journal" className="link hover:text-ivory">
            Journal
          </Link>
        </nav>
        <p className="eyebrow mt-10 text-gold">
          {article.category} · {article.readingMinutes} min read
        </p>
        <h1 className="display display-lg mt-5 max-w-5xl text-balance">
          <Words text={article.title} />
        </h1>
        <p className="lede mt-6 max-w-2xl">{article.excerpt}</p>
        <p className="mt-8 text-xs text-muted">
          By {article.author} · {formatDate(article.publishedAt)}
        </p>
      </header>
      <div className="relative mx-auto aspect-[16/10] max-w-[104rem] bg-surface">
        <Image src={article.coverImage} alt="" fill priority sizes="100vw" className="object-contain" />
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
              <p className="eyebrow text-muted">Next in the journal</p>
              <p className="display display-sm mt-4 max-w-2xl group-hover:text-gold-soft">{next.title}</p>
            </div>
            <span className="eyebrow text-ivory-dim">Read →</span>
          </WarmLink>
        </aside>
      )}
    </article>
  );
}

export default function ArticlePage({ params }) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Article params={params} />
    </Suspense>
  );
}
