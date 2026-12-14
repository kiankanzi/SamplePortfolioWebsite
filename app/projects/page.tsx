import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ProjectCard } from "@/components/project-card";
import { Lines, Reveal } from "@/components/reveal";
import { Eyebrow } from "@/components/ui";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "نمونه کارها",
  description: "پروژه‌های طراحی و توسعهٔ وب‌سایت استودیو پیوند.",
};

const en = new Intl.NumberFormat("en-US");

export default function ProjectsPage() {
  return (
    <section className="wrap pt-28 pb-20 md:pt-40 md:pb-32">
      <div className="enter" style={{ "--i": 3 } as CSSProperties}>
        <Eyebrow index="03" label="Selected work" />
      </div>
      <div className="mt-6 flex items-start justify-between gap-6">
        <h1 className="display-xl enter-lines" style={{ "--i": 4 } as CSSProperties}>
          <Lines lines={["نمونه کارها"]} />
        </h1>
        <div className="enter flex flex-col items-center gap-2 pt-[1vw]" style={{ "--i": 5 } as CSSProperties}>
          <span className="text-[clamp(1.25rem,2vw,2.25rem)]">{en.format(projects.length)}</span>
          <span aria-hidden="true" className="text-[clamp(1.5rem,3vw,3.25rem)] leading-none font-light">
            ↙
          </span>
        </div>
      </div>

      <ul className="mt-12 grid gap-x-[2vw] gap-y-12 md:mt-16 md:grid-cols-2 md:gap-y-16">
        {projects.map((p, i) => (
          <li key={p.slug} id={p.slug} className="scroll-mt-28">
            <Reveal variant="tilt" delay={i % 2}>
              <ProjectCard project={p} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
