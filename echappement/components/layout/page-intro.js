import Image from "next/image";
import Link from "next/link";
import { Words } from "@/components/motion/words";
import { plateSrc } from "@/features/watch3d/plates";

/*
  Opening block of an inner page: breadcrumb, eyebrow, display title, lede.
  With `plate` (a key of features/watch3d/plates.js) it becomes a full-height opening with a
  close-up of a watch behind the title. An unknown key falls back to the plain version, so a
  maison or collection added in the admin still gets a complete page. `short` keeps the opening
  low enough that the list below it shows at once.
*/
export function PageIntro({ eyebrow, title, lede, crumbs = [], children, plate, plateAlt = "", short = false, className = "" }) {
  const src = plateSrc(plate);
  return (
    <header
      className={
        src
          ? `relative isolate flex flex-col justify-end overflow-hidden ${short ? "lg:min-h-[min(66svh,40rem)]" : "min-h-[min(88svh,46rem)] lg:min-h-[min(92svh,60rem)]"} ${className}`
          : className
      }
    >
      {src && (
        <>
          <div className="sd-leave absolute inset-x-0 top-0 -z-10 h-[72%] lg:left-[9%] lg:h-full">
            <Image src={src} alt={plateAlt} fill priority fetchPriority="high" sizes="(min-width: 1024px) 100vw, 170vw" className="plate-in object-cover object-[78%_50%] lg:object-[60%_50%]" />
          </div>
          {/* The picture falls away into the page, so the title always sits on obsidian. */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-obsidian from-29% via-obsidian/70 via-50% to-transparent to-78% lg:from-0% lg:via-obsidian/30 lg:via-20% lg:to-50%" />
          <div aria-hidden className="absolute inset-0 -z-10 hidden bg-linear-to-r from-obsidian from-20% via-obsidian/60 via-45% to-transparent to-70% lg:block" />
          {/* The menu stays readable over bright metal. */}
          <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[calc(var(--header-h)+5rem)] bg-linear-to-b from-obsidian/90 via-obsidian/60 via-55% to-transparent" />
        </>
      )}
      <div className={`shell w-full ${src ? `pb-14 ${short ? "pt-[calc(var(--header-h)+9rem)]" : "pt-[calc(var(--header-h)+14rem)]"} sm:pb-20 lg:pt-[calc(var(--header-h)+5rem)]` : "pb-12 pt-[calc(var(--header-h)+3.5rem)] sm:pb-16 sm:pt-[calc(var(--header-h)+5rem)]"}`}>
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-muted">
              {crumbs.map((c, i) => (
                <li key={c.href ?? c.label} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {c.href ? (
                    <Link href={c.href} className="link hover:text-ivory">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-ivory-dim">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <p className="eyebrow text-gold">{eyebrow}</p>}
        <h1 className={`display mt-5 text-balance ${src ? (short ? "display-lg max-w-[14ch]" : "display-xl max-w-[9ch]") : "display-lg max-w-5xl"}`}>
          {typeof title === "string" ? <Words text={title} /> : title}
        </h1>
        {lede && <p className={`lede mt-6 text-pretty ${src ? "max-w-xl" : "max-w-2xl"}`}>{lede}</p>}
        {children}
      </div>
    </header>
  );
}
