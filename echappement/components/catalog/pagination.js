import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Page links that keep every other search param.
export function Pagination({ page, pages, basePath, params = {} }) {
  if (pages <= 1) return null;
  const href = (n) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== "page") q.set(k, Array.isArray(v) ? v.join(",") : v);
    if (n > 1) q.set("page", String(n));
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const numbers = [];
  for (let n = 1; n <= pages; n++) {
    if (n === 1 || n === pages || Math.abs(n - page) <= 1) numbers.push(n);
    else if (numbers.at(-1) !== "…") numbers.push("…");
  }
  return (
    <nav aria-label="Pages" className="mt-16 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} className="grid size-11 place-items-center text-ivory-dim hover:text-ivory" aria-label="Previous page">
          <ArrowLeft className="size-4" />
        </Link>
      ) : (
        <span className="size-11" />
      )}
      {numbers.map((n, i) =>
        n === "…" ? (
          <span key={`gap-${i}`} className="px-2 text-muted">
            …
          </span>
        ) : (
          <Link
            key={n}
            href={href(n)}
            aria-current={n === page ? "page" : undefined}
            className={`num grid size-11 place-items-center text-sm ${n === page ? "border-b border-gold text-ivory" : "text-muted hover:text-ivory"}`}
          >
            {n}
          </Link>
        ),
      )}
      {page < pages ? (
        <Link href={href(page + 1)} className="grid size-11 place-items-center text-ivory-dim hover:text-ivory" aria-label="Next page">
          <ArrowRight className="size-4" />
        </Link>
      ) : (
        <span className="size-11" />
      )}
    </nav>
  );
}
