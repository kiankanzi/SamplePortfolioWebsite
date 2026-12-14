import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { ShowMore } from "@/components/show-more";
import { projects } from "@/lib/content";

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title">
      <div className="wrap py-14 md:py-24">
        <Reveal className="flex items-end justify-between gap-6">
          <SectionHeading id="projects-title" index="03" label="Selected work" title="نمونه کارها" />
          <Link
            href="/projects"
            className="group hidden h-11 shrink-0 items-center gap-2 rounded-full border border-line px-5 font-medium transition-[border-color,transform] duration-200 hover:border-ink active:scale-[0.97] md:inline-flex"
          >
            همهٔ پروژه‌ها
            <span aria-hidden="true" className="transition-transform duration-300 ease-out-soft group-hover:-translate-x-1">
              ←
            </span>
          </Link>
        </Reveal>

        <ShowMore
          limit={2}
          className="mt-8 grid gap-x-8 gap-y-10 md:mt-12 md:grid-cols-2 md:gap-y-14"
          items={projects.map((p, i) => (
            <Reveal key={p.slug} delay={i % 2}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        />
      </div>
    </section>
  );
}
