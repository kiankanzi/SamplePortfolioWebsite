import Link from "next/link";
import { Parallax } from "@/components/parallax";
import { ProjectMock } from "@/components/project-mock";
import { RollText } from "@/components/ui";
import type { Project } from "@/lib/content";

/* Work card: the site mock-up floats in a liquid-glass frame; the title rolls on hover. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects#${project.slug}`} className="group block rounded-[var(--radius-stage)] focus-visible:outline-offset-4">
      <div className="lg relative aspect-[16/11] overflow-hidden rounded-[var(--radius-stage)]">
        <Parallax amount={8} className="absolute inset-0">
          <div className="h-full p-5 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] md:p-[6%]">
            <ProjectMock project={project} />
          </div>
        </Parallax>
      </div>
      <p className="mt-4 text-xs text-muted">
        {project.category} <span className="mx-1 text-faint">•</span> {project.year}{" "}
        <span className="mx-1 text-faint">•</span> <span dir="ltr">{project.stack}</span>
      </p>
      <h3 className="mt-1 text-2xl font-medium md:text-[clamp(1.5rem,2vw,2.25rem)]">
        <RollText>{project.title}</RollText>
      </h3>
    </Link>
  );
}
