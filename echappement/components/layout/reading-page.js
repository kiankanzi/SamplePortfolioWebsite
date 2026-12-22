import { PageIntro } from "./page-intro";

/*
  A page made to be read: an opening, a list of contents that stays beside the text on wide
  screens, and sections. Each section is { id, title, body } where body is any JSX.
*/
export function ReadingPage({ intro, updated, sections, children }) {
  return (
    <>
      <PageIntro {...intro} />
      <div className="shell grid gap-14 border-t border-line pb-28 pt-14 lg:grid-cols-12 lg:pb-40 lg:pt-20">
        <nav aria-label="On this page" className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+3rem)]">
            <ol className="grid gap-1 text-ivory-dim">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="inline-flex min-h-9 items-center hover:text-ivory">
                    <span className="link">{s.title}</span>
                  </a>
                </li>
              ))}
            </ol>
            {updated && <p className="mt-8 text-xs text-muted">Last changed {updated}</p>}
          </div>
        </nav>
        <div className="lg:col-span-7 lg:col-start-6">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className={`reading ${i ? "mt-16 lg:mt-24" : ""}`}>
              <h2 id={`${s.id}-title`} className="display display-sm">
                {s.title}
              </h2>
              <div className="mt-6">{s.body}</div>
            </section>
          ))}
          {children}
        </div>
      </div>
    </>
  );
}

export function Rows({ rows }) {
  return (
    <dl className="mt-2">
      {rows.map(([k, v]) => (
        <div key={k} className="grid gap-1.5 border-t border-line py-4 last:border-b sm:grid-cols-[11rem_1fr] sm:gap-6">
          <dt className="text-ivory">{k}</dt>
          <dd className="text-ivory-dim">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
