import Link from "next/link";
import { CrossRow } from "@/components/ui";

/* Dark band at the foot of every page that leads on to the next one (after lusion.co). */
export function NextPage({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="group block bg-ink text-paper">
      <div className="wrap pt-8 pb-6 md:pt-12">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="tag text-paper/50">Next page</p>
            <p className="mt-3 text-3xl font-medium md:text-5xl">{label}</p>
          </div>
          <span className="flex items-center gap-3 pb-2">
            <span className="relative block h-px w-24 overflow-hidden bg-paper/20 md:w-40">
              <span className="absolute inset-0 origin-right scale-x-[0.35] bg-accent-soft transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.1,1)] group-hover:scale-x-100" />
            </span>
            <span aria-hidden="true" className="transition-transform duration-500 group-hover:-translate-x-1">
              ←
            </span>
          </span>
        </div>
        <CrossRow className="mt-8 text-paper/50" />
      </div>
    </Link>
  );
}
