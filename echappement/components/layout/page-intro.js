import Image from "next/image";
import Link from "next/link";
import { Words } from "@/components/motion/words";
import { plateSrc } from "@/features/watch3d/plates";

/*
  Opening block of an inner page: breadcrumb, eyebrow, display title, lede.
  With `plate` (a key of features/watch3d/plates.js) the page opens like the homepage: text on
  paper, and a close-up of a watch on a lit linen panel that runs off the edge of the screen. An
  unknown key falls back to the plain version, so a maison or collection added in the admin
  still gets a complete page. `short` keeps the list below it on the first screen.
*/
export function PageIntro({ eyebrow, title, lede, crumbs = [], children, plate, plateAlt = "", short = false, className = "" }) {
  const src = plateSrc(plate);
  const text = (
    <>
      {crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-stone">
            {crumbs.map((c, i) => (
              <li key={c.href ?? c.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? (
                  <Link href={c.href} className="link hover:text-ink">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-ink-soft">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {eyebrow && <p className="eyebrow text-stone">{eyebrow}</p>}
      <h1 className={`display display-lg max-w-5xl text-balance ${eyebrow ? "mt-3" : ""}`}>{typeof title === "string" ? <Words text={title} /> : title}</h1>
      {lede && <p className="lede mt-6 max-w-2xl text-pretty">{lede}</p>}
      {children}
    </>
  );

  if (!src) {
    return <header className={`shell pb-10 pt-[calc(var(--header-h)+2rem)] sm:pb-12 sm:pt-[calc(var(--header-h)+3rem)] ${className}`}>{text}</header>;
  }
  return (
    <header className={`relative isolate overflow-hidden ${className}`}>
      <div className={`tile relative mt-[var(--header-h)] rounded-none lg:rounded-l-tile sm:aspect-[2/1] lg:absolute lg:bottom-0 lg:right-0 lg:top-[var(--header-h)] lg:-z-10 lg:mt-0 lg:aspect-auto lg:w-[56%] ${short ? "aspect-[2/1]" : "aspect-[5/4]"}`}>
        <div className="sd-leave absolute inset-0">
          <Image src={src} alt={plateAlt} fill priority fetchPriority="high" sizes="(min-width: 1024px) 90vw, 170vw" className="plate-in object-cover object-[84%_50%]" />
        </div>
      </div>
      <div className={`shell flex flex-col justify-center ${short ? "lg:min-h-[min(66svh,38rem)]" : "lg:min-h-[min(88svh,54rem)]"}`}>
        <div className={`pt-9 sm:pt-12 lg:max-w-[calc(44%-1.5rem)] lg:pt-[calc(var(--header-h)+2rem)] ${short ? "pb-8 sm:pb-10 lg:pb-12" : "pb-14 lg:pb-16"}`}>{text}</div>
      </div>
    </header>
  );
}
