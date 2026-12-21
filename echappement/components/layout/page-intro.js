import Link from "next/link";

// Opening block of an inner page: breadcrumb, eyebrow, display title, lede.
export function PageIntro({ eyebrow, title, lede, crumbs = [], children, className = "" }) {
  return (
    <header className={`shell pb-12 pt-[calc(var(--header-h)+3.5rem)] sm:pb-16 sm:pt-[calc(var(--header-h)+5rem)] ${className}`}>
      {crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-muted">
            {crumbs.map((c, i) => (
              <li key={c.href ?? c.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? (
                  <Link href={c.href} className="link hover:text-ivory">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-ivory-dim">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {eyebrow && <p className="eyebrow text-gold">{eyebrow}</p>}
      <h1 className="display display-lg mt-5 max-w-5xl text-balance">{title}</h1>
      {lede && <p className="lede mt-6 max-w-2xl text-pretty">{lede}</p>}
      {children}
    </header>
  );
}
