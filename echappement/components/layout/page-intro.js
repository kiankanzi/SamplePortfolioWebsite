import Link from "next/link";

// Opening block of an inner page: breadcrumb, eyebrow, display title, lede.
export function PageIntro({ eyebrow, title, lede, crumbs = [], children, className = "" }) {
  return (
    <header className={`shell pb-10 pt-[calc(var(--header-h)+2rem)] sm:pb-12 sm:pt-[calc(var(--header-h)+3rem)] ${className}`}>
      {crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-stone">
            {crumbs.map((c, i) => (
              <li key={c.href ?? c.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? (
                  <Link href={c.href} className="link hover:text-ink">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-ink-soft">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {eyebrow && <p className="eyebrow text-stone">{eyebrow}</p>}
      <h1 className={`display display-lg max-w-5xl text-balance ${eyebrow ? "mt-3" : ""}`}>{title}</h1>
      {lede && <p className="lede mt-6 max-w-2xl text-pretty">{lede}</p>}
      {children}
    </header>
  );
}
