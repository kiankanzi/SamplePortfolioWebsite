import { MdVpnLock } from "react-icons/md";
import { SnowCap } from "@/components/festive-decor";
import { Parallax } from "@/components/parallax";
import { ProjectShot } from "@/components/project-shot";
import { RollText } from "@/components/ui";
import { needsVpn, type Project } from "@/lib/content";

/*
  Work card: a screenshot of the site floats in a liquid-glass frame; the title rolls on
  hover and the arrow beside it leans out. The whole card opens the live site in a new tab.
*/
export function ProjectCard({
  project,
  newTab,
  vpn,
  rtl,
  level = 3,
  eager = false,
}: {
  project: Project;
  /** Spoken note for screen readers: "opens in a new tab". */
  newTab: string;
  /** Tooltip and spoken note of the VPN badge on sites that may need a VPN. */
  vpn: string;
  rtl: boolean;
  level?: 2 | 3;
  /** Load the screenshot at once (cards on the first screen). */
  eager?: boolean;
}) {
  const Title = level === 2 ? "h2" : "h3";
  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener"
      className="group relative block rounded-[var(--radius-stage)] focus-visible:outline-offset-4"
    >
      {needsVpn(project) && (
        // Above the frame, top left in both languages; the lists leave room for it in their row gap.
        // The spoken version sits after the title.
        <span
          title={vpn}
          aria-hidden="true"
          dir="ltr"
          className="absolute bottom-full left-0 z-10 mb-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-sm leading-none font-medium text-ink shadow-lg"
        >
          <MdVpnLock className="size-5" />
          VPN
        </span>
      )}
      <div className="lg relative aspect-[16/11] overflow-hidden rounded-[var(--radius-stage)]">
        <Parallax amount={8} className="absolute inset-0">
          <div className="h-full p-5 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] md:p-[6%]">
            <ProjectShot project={project} eager={eager} />
          </div>
        </Parallax>
      </div>
      <SnowCap />
      <p className="mt-4 text-xs text-muted">
        {project.category}{" "}
        <span aria-hidden="true" className="mx-1 text-faint">
          •
        </span>{" "}
        {project.year}{" "}
        <span aria-hidden="true" className="mx-1 text-faint">
          •
        </span>{" "}
        <bdi>{project.stack}</bdi>
      </p>
      <Title className="mt-1 flex items-center gap-2 text-2xl font-medium md:text-[clamp(1.5rem,2vw,2.25rem)]">
        <RollText>{project.title}</RollText>
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-[0.55em] flex-none text-muted transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5 ${
            rtl ? "group-hover:-translate-x-0.5 group-focus-visible:-translate-x-0.5" : "group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
          }`}
        >
          <path d={rtl ? "M11 11 5 5M10 5H5v5" : "M5 11l6-6M6 5h5v5"} />
        </svg>
        <span className="sr-only">({newTab})</span>
        {needsVpn(project) && <span className="sr-only">{vpn}</span>}
      </Title>
    </a>
  );
}
