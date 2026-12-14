import Link from "next/link";
import { ProjectMock } from "@/components/project-mock";
import type { Project } from "@/lib/content";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects#${project.slug}`} className="group block rounded-3xl focus-visible:outline-offset-4">
      <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-surface p-5 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 md:rounded-3xl md:p-10">
        <div className="h-full transition-transform duration-500 ease-out-soft group-hover:scale-[1.025]">
          <ProjectMock project={project} />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold md:text-xl">{project.title}</h3>
          <p className="mt-1 text-sm text-muted">
            {project.category} · {project.year}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line transition-[background-color,border-color,color] duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-paper"
        >
          <span className="transition-transform duration-300 ease-out-soft group-hover:-translate-x-0.5">←</span>
        </span>
      </div>
    </Link>
  );
}
