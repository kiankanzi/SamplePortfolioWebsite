import Link from "next/link";
import { ProjectMock } from "@/components/project-mock";
import type { Project } from "@/lib/content";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <Link
      href={`/projects#${project.slug}`}
      className="group block rounded-3xl focus-visible:outline-offset-4"
    >
      <div className="relative aspect-[16/11] overflow-hidden rounded-3xl bg-surface p-6 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 md:p-10">
        <div className="h-full transition-transform duration-500 ease-out-soft group-hover:scale-[1.025]">
          <ProjectMock project={project} />
        </div>
        <span className="tag absolute top-5 left-5 rounded-full bg-paper px-2.5 py-1 text-muted shadow-sm" dir="ltr">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <h3 className="text-xl font-bold md:text-2xl">{project.title}</h3>
          <p className="mt-2 leading-7 text-muted">{project.summary}</p>
        </div>
        <span
          aria-hidden="true"
          className="mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line transition-[background-color,border-color,color] duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-paper"
        >
          <span className="transition-transform duration-300 ease-out-soft group-hover:-translate-x-0.5">←</span>
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted">
        <span className="rounded-full border border-line px-3 py-1">{project.category}</span>
        <span className="rounded-full border border-line px-3 py-1">{project.year}</span>
        <span className="tag rounded-full border border-line px-3 py-1 normal-case">{project.stack}</span>
      </div>
    </Link>
  );
}
