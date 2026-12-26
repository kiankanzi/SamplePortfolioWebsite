import { Fluid } from "@/components/fluid";
import { ProjectCard } from "@/components/project-card";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { ShowMore } from "@/components/show-more";
import { Eyebrow, PillLink } from "@/components/ui";
import { getHref, getT } from "@/lib/i18n-server";

/*
  Selected work in glass frames, travelling through the particle gallery tunnel.
  Three projects (or six, nine…) sit three in a row on wide screens, so no card is left
  alone on the last row; other counts keep the two-column grid.
*/
export async function Projects() {
  const t = await getT();
  const href = await getHref();
  const list = t.work.projects;
  return (
    <ScrollPanel tone="glass" world="tunnel" navLabel={t.work.nav} id="projects" labelledBy="projects-title" className="mt-4 md:mt-6">
      <div className="wrap py-16 md:py-32">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Reveal>
              <Eyebrow index="03" label="Selected work" />
            </Reveal>
            <Reveal as="h2" id="projects-title" variant="lines" className="display-xl glow mt-5">
              <Lines
                lines={[
                  <span key="t" className="inline-flex items-start gap-3">
                    {t.work.title}
                    <sup className="mt-[0.2em] text-[0.22em] font-normal text-muted">{list.length}</sup>
                  </span>,
                ]}
              />
            </Reveal>
          </div>
          <Reveal delay={1} className="max-w-xs text-sm leading-7 text-muted">
            {t.work.note}
          </Reveal>
        </div>

        <ShowMore
          limit={3}
          className={`mt-16 grid gap-x-[2vw] gap-y-18 md:mt-20 md:grid-cols-2 md:gap-y-24 ${list.length % 3 === 0 ? "lg:grid-cols-3" : ""}`}
          items={list.map((p, i) => (
            <Fluid key={p.slug} depth={i % 2 ? 1 : 0.7}>
              <ProjectCard project={p} newTab={t.ui.newTab} vpn={t.ui.vpn} rtl={t.dir === "rtl"} />
            </Fluid>
          ))}
        />

        <Reveal className="mt-10 flex justify-center md:mt-16">
          <PillLink href={href("/projects")} tone="light">
            {t.work.all}
          </PillLink>
        </Reveal>
      </div>
    </ScrollPanel>
  );
}
