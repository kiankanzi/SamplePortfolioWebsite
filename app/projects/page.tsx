import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Fluid } from "@/components/fluid";
import { ProjectCard } from "@/components/project-card";
import { Lines } from "@/components/reveal";
import { Eyebrow } from "@/components/ui";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "نمونه کارها",
  description: "پروژه‌های طراحی و توسعهٔ وب‌سایت استودیو پیوند.",
};

export default function ProjectsPage() {
  return (
    <>
      <section data-world="tunnel" data-label="نمونه کارها" className="wrap pt-28 md:pt-40">
        <div className="enter" style={{ "--i": 3 } as CSSProperties}>
          <Eyebrow index="03" label="Selected work" />
        </div>
        <div className="mt-6 flex items-start justify-between gap-6">
          <h1 className="display-xl glow enter-lines" style={{ "--i": 4 } as CSSProperties}>
            <Lines lines={["نمونه کارها"]} />
          </h1>
          <div className="enter flex flex-col items-center gap-2 pt-[1vw]" style={{ "--i": 5 } as CSSProperties}>
            <span className="text-[clamp(1.25rem,2vw,2.25rem)]">{projects.length}</span>
            <span aria-hidden="true" className="text-[clamp(1.5rem,3vw,3.25rem)] leading-none font-light">
              ↙
            </span>
          </div>
        </div>
      </section>

      <section data-world="mark" data-label="پروژه‌ها" aria-label="فهرست پروژه‌ها" className="wrap pt-12 pb-10 md:pt-16">
        <ul className="grid gap-x-[2vw] gap-y-12 md:grid-cols-2 md:gap-y-16">
          {projects.map((p, i) => (
            <li key={p.slug} id={p.slug} className="scroll-mt-28">
              <Fluid depth={i % 2 ? 1 : 0.7}>
                <ProjectCard project={p} />
              </Fluid>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
