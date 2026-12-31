import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Fluid } from "@/components/fluid";
import { ProjectCard } from "@/components/project-card";
import { Lines } from "@/components/reveal";
import { Eyebrow } from "@/components/ui";
import { getT, alternatesFor, pageTitle } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: await pageTitle(t.meta.projects.title), description: t.meta.projects.description, alternates: await alternatesFor("/projects") };
}

export default async function ProjectsPage() {
  const t = await getT();
  const list = t.work.projects;
  return (
    <>
      <section data-world="tunnel" data-label={t.work.nav} className="wrap pt-28 md:pt-40">
        <div className="enter" style={{ "--i": 3 } as CSSProperties}>
          <Eyebrow index="03" label="Selected work" />
        </div>
        <div className="mt-6 flex items-start justify-between gap-6">
          <h1 className="display-xl glow enter-lines" style={{ "--i": 4 } as CSSProperties}>
            <Lines lines={[t.work.title]} />
          </h1>
          <div className="enter flex flex-col items-center gap-2 pt-[1vw]" style={{ "--i": 5 } as CSSProperties}>
            <span className="text-[clamp(1.25rem,2vw,2.25rem)]">{list.length}</span>
            <span aria-hidden="true" className="text-[clamp(1.5rem,3vw,3.25rem)] leading-none font-light">
              {t.dir === "rtl" ? "↙" : "↘"}
            </span>
          </div>
        </div>
      </section>

      {/* The first cards show on the first screen, so the list has no Suspense boundary (see
          app/[lang]/page.tsx). Their row loads at once, the rest as the visitor gets near. */}
      <section data-world="mark" data-label={t.work.listNav} aria-label={t.work.listLabel} className="wrap pt-16 pb-10 md:pt-20">
        {/* Three in a row on wide screens when the count allows it, as on the home page. */}
        <ul className={`grid gap-x-[2vw] gap-y-18 md:grid-cols-2 md:gap-y-24 ${list.length % 3 === 0 ? "lg:grid-cols-3" : ""}`}>
          {list.map((p, i) => (
            <li key={p.slug} id={p.slug} className="scroll-mt-28">
              <Fluid depth={i % 2 ? 1 : 0.7}>
                <ProjectCard project={p} newTab={t.ui.newTab} vpn={t.ui.vpn} rtl={t.dir === "rtl"} level={2} eager={i < 3} />
              </Fluid>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
