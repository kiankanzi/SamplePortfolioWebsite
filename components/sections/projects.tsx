import { Fluid } from "@/components/fluid";
import { ProjectCard } from "@/components/project-card";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { ShowMore } from "@/components/show-more";
import { Eyebrow, PillLink } from "@/components/ui";
import { projects } from "@/lib/content";

/* Selected work in glass frames, travelling through the particle gallery tunnel. */
export function Projects() {
  return (
    <ScrollPanel tone="glass" world="tunnel" navLabel="نمونه کارها" id="projects" labelledBy="projects-title" className="mt-4 md:mt-6">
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
                    نمونه کارها
                    <sup className="mt-[0.2em] text-[0.22em] font-normal text-muted">{projects.length}</sup>
                  </span>,
                ]}
              />
            </Reveal>
          </div>
          <Reveal delay={1} className="max-w-xs text-sm leading-7 text-muted">
            چند پروژهٔ اخیر؛ از فروشگاه اینترنتی تا داشبورد یک سرویس پرداخت.
          </Reveal>
        </div>

        <ShowMore
          limit={2}
          className="mt-8 grid gap-x-[2vw] gap-y-10 md:mt-14 md:grid-cols-2 md:gap-y-16"
          items={projects.map((p, i) => (
            <Fluid key={p.slug} depth={i % 2 ? 1 : 0.7}>
              <ProjectCard project={p} />
            </Fluid>
          ))}
        />

        <Reveal className="mt-10 flex justify-center md:mt-16">
          <PillLink href="/projects" tone="light">
            همهٔ پروژه‌ها
          </PillLink>
        </Reveal>
      </div>
    </ScrollPanel>
  );
}
