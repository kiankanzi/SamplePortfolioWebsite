import { ProjectCard } from "@/components/project-card";
import { Lines, Reveal } from "@/components/reveal";
import { ShowMore } from "@/components/show-more";
import { Eyebrow, PillLink } from "@/components/ui";
import { projects } from "@/lib/content";

const fa = new Intl.NumberFormat("fa-IR");

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="wrap pb-14 md:pb-36">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Reveal>
            <Eyebrow index="03" label="Selected work" />
          </Reveal>
          <Reveal as="h2" id="projects-title" variant="lines" className="display-xl mt-5">
            <Lines
              lines={[
                <span key="t" className="inline-flex items-start gap-3">
                  نمونه کارها
                  <sup className="mt-[0.2em] text-[0.22em] font-normal text-muted">{fa.format(projects.length)}</sup>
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
          <Reveal key={p.slug} variant="tilt" delay={i % 2}>
            <ProjectCard project={p} />
          </Reveal>
        ))}
      />

      <Reveal className="mt-10 flex justify-center md:mt-16">
        <PillLink href="/projects" tone="paper">
          همهٔ پروژه‌ها
        </PillLink>
      </Reveal>
    </section>
  );
}
