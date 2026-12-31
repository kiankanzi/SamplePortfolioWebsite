import { MdVpnLock } from "react-icons/md";
import { SnowCap } from "@/components/festive-decor";
import { Fluid } from "@/components/fluid";
import { PlanCompare } from "@/components/plan-compare";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Eyebrow, PillLink, RollText } from "@/components/ui";
import { needsVpn } from "@/lib/content";
import { getHomeContent } from "@/lib/home-content";
import { getHref, getT } from "@/lib/i18n-server";

/** The project shown large, with its plan: public/work/<slug>-plan.svg and -1920.webp. */
const FEATURED = "atiehprint";

/*
  03 Selected work: one project as a plan and as the live site, then the others as pictures
  that open the live sites. The filter is a group of radio buttons that CSS reads
  (.work-set in globals.css), so it needs no script and the grid never renders again.
*/
export async function Projects() {
  const t = await getT();
  const href = await getHref();
  const c = getHomeContent(t.locale).work;
  const featured = t.work.projects.find((p) => p.slug === FEATURED);
  const order = Object.keys(c.projects);
  const place = (slug: string) => (order.indexOf(slug) + 1 || order.length + 1);
  const list = t.work.projects.filter((p) => p.slug !== FEATURED).sort((a, b) => place(a.slug) - place(b.slug));
  return (
    <ScrollPanel tone="glass" world="tunnel" navLabel={t.work.nav} id="projects" labelledBy="projects-title" className="mt-4 md:mt-6">
      <div className="wrap py-16 md:py-32">
        <div className="grid gap-5 lg:grid-cols-[7fr_4fr] lg:items-end lg:gap-20">
          <div>
            <Reveal>
              <Eyebrow index="03" label="Selected work" />
            </Reveal>
            <Reveal as="h2" id="projects-title" variant="lines" className="display-l glow mt-5">
              <Lines lines={[t.work.title]} />
            </Reveal>
          </div>
          <Reveal as="p" delay={1} className="max-w-md leading-7 text-muted lg:pb-3">
            {c.note}
          </Reveal>
        </div>

        {featured && (
          <article className="mt-10 md:mt-14">
            <Fluid depth={0.4} className="relative">
              <PlanCompare slug={FEATURED} label={c.slide} />
              <SnowCap />
            </Fluid>
            {/* The drawing is always on the left, so its label is too. */}
            <p aria-hidden="true" dir="ltr" className="mt-3 flex justify-between text-sm text-muted">
              <span>{c.plan}</span>
              <span>{c.live}</span>
            </p>
            <div className="mt-6 flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
              <div>
                <h3 className="text-2xl font-medium">{featured.title}</h3>
                <p className="mt-2 max-w-[56ch] leading-7 text-muted">{featured.summary}</p>
              </div>
              <a href={featured.url} target="_blank" rel="noopener" className="pill pill-accent group flex-none">
                <span aria-hidden="true" className="pill-arrow">
                  {t.arrow}
                </span>
                <RollText>{c.visit}</RollText>
                <span aria-hidden="true" className="pill-dot" />
                <span className="sr-only">({t.ui.newTab})</span>
              </a>
            </div>
          </article>
        )}

        <fieldset className="work-set relative mt-16 min-w-0 md:mt-24">
          <legend className="sr-only">{c.show}</legend>
          {/* The buttons come before the labels and the grid, so plain sibling selectors can read them. */}
          {Object.keys(c.filters).map((kind) => (
            <input key={kind} id={`work-${kind}`} type="radio" name="work-kind" value={kind} defaultChecked={kind === "all"} className="sr-only" />
          ))}
          <div className="work-filter">
            {Object.entries(c.filters).map(([kind, label]) => (
              <label key={kind} htmlFor={`work-${kind}`}>
                {label}
              </label>
            ))}
          </div>
          <ul className="work-grid">
            {list.map((p) => {
              const known = c.projects[p.slug];
              const shot = `/work/${p.slug}`;
              return (
                <li key={p.slug} data-kind={known?.kind}>
                  <a href={p.url} target="_blank" rel="noopener">
                    <span className="work-shot">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`${shot}-720.webp`}
                        srcSet={`${known ? `${shot}-560.webp 560w, ` : ""}${shot}-720.webp 720w, ${shot}-1280.webp 1280w`}
                        // The first picture is full width on phones; 3x screens get the 2x file (see PlanCompare).
                        sizes={p === list[0] ? "(max-width: 48rem) and (min-resolution: 2.5dppx) 58vw, (min-width: 48rem) 30vw, 94vw" : "(min-width: 48rem) 30vw, 46vw"}
                        width={1280}
                        height={800}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span className="mt-3 flex items-start justify-between gap-3">
                      <span>
                        <span className="block font-medium">{known?.name ?? p.title}</span>
                        <span className="mt-0.5 block text-sm text-muted">{known?.sub ?? p.category}</span>
                      </span>
                      {needsVpn(p) && (
                        <span title={t.ui.vpn} className="mt-0.5 flex-none text-muted">
                          <span aria-hidden="true" dir="ltr" className="flex items-center gap-1 text-xs leading-5 font-medium">
                            <MdVpnLock className="size-4" />
                            VPN
                          </span>
                          <span className="sr-only">{t.ui.vpn}</span>
                        </span>
                      )}
                    </span>
                    <span className="sr-only">({t.ui.newTab})</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </fieldset>

        <div className="mt-12 flex justify-center md:mt-16">
          <PillLink href={href("/projects")} tone="light">
            {t.work.all}
          </PillLink>
        </div>
      </div>
    </ScrollPanel>
  );
}
