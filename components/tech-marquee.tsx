import type { IconType } from "react-icons";
import { GrMysql } from "react-icons/gr";
import {
  SiCss,
  SiFigma,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiReact,
  SiTailwindcss,
  SiThreedotjs,
  SiTypescript,
  SiVercel,
  SiVuedotjs,
} from "react-icons/si";
import { SnowCap, SnowmanAndGifts } from "@/components/festive-decor";
import { getT } from "@/lib/i18n-server";

/* Names are the same in both languages. Add or remove a tool here; the loop adapts. */
const tech: { name: string; Icon: IconType }[] = [
  { name: "Next.js", Icon: SiNextdotjs },
  { name: "React.js", Icon: SiReact },
  { name: "Node.js", Icon: SiNodedotjs },
  { name: "Vue.js", Icon: SiVuedotjs },
  { name: "PHP", Icon: SiPhp },
  { name: "TypeScript", Icon: SiTypescript },
  { name: "JavaScript", Icon: SiJavascript },
  { name: "Tailwind CSS", Icon: SiTailwindcss },
  { name: "Three.js", Icon: SiThreedotjs },
  { name: "PostgreSQL", Icon: SiPostgresql },
  { name: "MySQL", Icon: GrMysql },
  { name: "HTML5", Icon: SiHtml5 },
  { name: "CSS", Icon: SiCss },
  { name: "Figma", Icon: SiFigma },
  { name: "Git", Icon: SiGit },
  { name: "GitHub", Icon: SiGithub },
  { name: "Vercel", Icon: SiVercel },
];

/*
  Endless strip of the tools we work with, above the footer of every page, on
  glass so the particle world behind never crosses the names. Two identical
  lists sit side by side and the track moves by exactly one of them, so the loop has no
  seam (see .marquee in globals.css). CSS only; it holds still while hovered.
*/
export async function TechMarquee() {
  const t = await getT();
  return (
    <section aria-label={t.ui.tech} dir="ltr" className="festive-room wrap pt-10 md:pt-16">
      <div className="relative">
        <SnowmanAndGifts
          className={`absolute bottom-full z-10 -mb-0.5 h-14 w-auto md:h-20 ${t.dir === "rtl" ? "right-6 md:right-10" : "left-6 md:left-10"}`}
        />
        <SnowCap />
        <div className="lg overflow-hidden rounded-[var(--radius-stage)] py-5 md:py-7">
          <div className="marquee">
            <div className="marquee-track">
              {[false, true].map((copy) => (
                <ul key={String(copy)} aria-hidden={copy || undefined} className="marquee-list">
                  {tech.map(({ name, Icon }) => (
                    <li key={name} className="flex flex-none items-center gap-3 text-muted transition-colors duration-300 hover:text-ink">
                      <Icon aria-hidden="true" className="size-7 flex-none md:size-9" />
                      <span className="text-base leading-none font-medium whitespace-nowrap md:text-lg">{name}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
