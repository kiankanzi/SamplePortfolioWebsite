import { SnowCap, SnowmanAndGifts } from "@/components/festive-decor";
import sprite from "@/components/tech-icons.svg";
import { getT } from "@/lib/i18n-server";

/*
  Names are the same in both languages; the loop adapts to the list. The logos are symbols in
  tech-icons.svg, loaded once and kept by the browser, because written into the page they would
  be sent four times over (two copies of the list, each as HTML and as React's data). To add a
  tool, add its name and id here and a <symbol> with that id there.
*/
const tech: [name: string, id: string][] = [
  ["Next.js", "next-js"],
  ["React.js", "react-js"],
  ["Node.js", "node-js"],
  ["Vue.js", "vue-js"],
  ["PHP", "php"],
  ["TypeScript", "typescript"],
  ["JavaScript", "javascript"],
  ["Tailwind CSS", "tailwind-css"],
  ["Three.js", "three-js"],
  ["PostgreSQL", "postgresql"],
  ["MySQL", "mysql"],
  ["HTML5", "html5"],
  ["CSS", "css"],
  ["Figma", "figma"],
  ["Git", "git"],
  ["GitHub", "github"],
  ["Vercel", "vercel"],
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
                  {tech.map(([name, id]) => (
                    <li key={id} className="flex flex-none items-center gap-3 text-muted transition-colors duration-300 hover:text-ink">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-7 flex-none md:size-9">
                        <use href={`${sprite.src}#${id}`} />
                      </svg>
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
