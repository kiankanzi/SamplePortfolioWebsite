import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { projects } from "@/lib/content";

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title">
      <div className="wrap py-24 md:py-32">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            id="projects-title"
            index="03"
            label="Selected work"
            title="نمونه کارها"
          >
            چند پروژهٔ اخیر؛ از فروشگاه اینترنتی تا داشبورد یک سرویس پرداخت.
          </SectionHeading>
          <Link
            href="/projects"
            className="group inline-flex h-12 shrink-0 items-center gap-3 self-start rounded-full border border-line px-6 font-medium transition-[border-color,transform] duration-200 hover:border-ink active:scale-[0.97] md:self-auto"
          >
            مشاهدهٔ همهٔ پروژه‌ها
            <span aria-hidden="true" className="transition-transform duration-300 ease-out-soft group-hover:-translate-x-1">
              ←
            </span>
          </Link>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-16 md:grid-cols-2">
          {projects.map((p, i) => (
            <li key={p.slug}>
              <ProjectCard project={p} index={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
