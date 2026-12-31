import type { Project } from "@/lib/content";

/*
  Project thumbnail: a screenshot of the live site in a small browser frame, with the
  site's address in the bar. The pictures are public/work/<slug>-720.webp and
  <slug>-1280.webp (16:10, the top of the home page); the browser picks one by the
  width the card is shown at.
*/
export function ProjectShot({ project, eager = false }: { project: Project; eager?: boolean }) {
  const shot = `/work/${project.slug}`;
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0b0d13]/90 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
      <div className="flex h-8 shrink-0 items-center gap-3 border-b border-white/10 px-3" dir="ltr">
        <span className="flex gap-1.5">
          <span className="size-2 rounded-full bg-white/20" />
          <span className="size-2 rounded-full bg-white/20" />
          <span className="size-2 rounded-full bg-white/20" />
        </span>
        <span className="mx-auto h-4 max-w-[65%] truncate rounded-full bg-white/[0.06] px-3 font-mono text-[0.55rem] leading-4 text-[#8a8f9c]">
          {new URL(project.url).host}
        </span>
        <span aria-hidden="true" className="w-[2.25rem]" />
      </div>
      <div className="relative flex-1">
        {/* The site is a static export, so there is no image optimizer behind next/image: the two sizes are made ahead of time.
            <picture> keeps React from preloading the eager ones: the hint travels with the page's data, so any page
            that links to the projects would download their screenshots. The browser finds them in the HTML as early. */}
        <picture>
          <img
            src={`${shot}-1280.webp`}
            srcSet={`${shot}-720.webp 720w, ${shot}-1280.webp 1280w`}
            sizes="(min-width: 64rem) 30vw, (min-width: 48rem) 45vw, 92vw"
            width={1280}
            height={800}
            alt=""
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        </picture>
      </div>
    </div>
  );
}
