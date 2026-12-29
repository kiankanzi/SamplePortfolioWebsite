"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { shownAll } from "@/lib/scroll";

/*
  Slanted black wipe between pages (after lusion.co): the layer sweeps in from the
  right, the route changes underneath, then it sweeps out to the left while the new
  page's entrance plays. Same-page anchors and new tabs are left alone.
*/
const COVER = [
  { clipPath: "polygon(140% 0%, 140% 0%, 140% 100%, 120% 100%)" },
  { clipPath: "polygon(-40% 0%, 140% 0%, 140% 100%, -60% 100%)" },
];
const UNCOVER = [
  { clipPath: "polygon(-40% 0%, 140% 0%, 120% 100%, -40% 100%)" },
  { clipPath: "polygon(-40% 0%, 0% 0%, -20% 100%, -40% 100%)" },
];
const EASE = "cubic-bezier(0.4, 0, 0.1, 1)";

/* Survives a remount: switching language re-creates the whole client tree mid-transition,
   so the new layer picks up the pending route, starts covered and uncovers as usual. */
let handoff: { path: string; hash: string } | null = null;

export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const layer = useRef<HTMLDivElement>(null);
  const pending = useRef<{ path: string; hash: string } | null>(null);
  const cover = useRef<Animation | null>(null);
  const safety = useRef(0);

  const uncover = () => {
    const el = layer.current;
    if (!el || el.dataset.state === "idle" || el.dataset.state === "uncover") return;
    clearTimeout(safety.current);
    el.dataset.state = "uncover";
    document.documentElement.classList.remove("pt-active");
    window.__lenis?.start();
    const anim = el.animate(UNCOVER, { duration: 900, easing: EASE, fill: "forwards" });
    anim.onfinish = () => {
      el.dataset.state = "idle";
      cover.current?.cancel();
      cover.current = null;
      anim.cancel();
    };
  };

  // Intercept internal link clicks.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same page: anchors scroll with Lenis
      if (reduced || !layer.current) return;
      // Capture phase: take over before next/link's own click handler navigates.
      e.preventDefault();
      e.stopPropagation();
      if (layer.current.dataset.state !== "idle") return;
      const el = layer.current;
      document.documentElement.classList.add("pt-active");
      el.dataset.state = "cover";
      window.__lenis?.stop();
      const anim = el.animate(COVER, { duration: 650, easing: EASE, fill: "forwards" });
      cover.current = anim;
      anim.onfinish = () => {
        el.dataset.state = "hold";
        pending.current = { path: url.pathname, hash: url.hash };
        handoff = pending.current;
        router.push(url.pathname + url.search + url.hash, { scroll: false });
        // If the route never settles, never leave the page covered.
        safety.current = window.setTimeout(uncover, 5000);
      };
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // When the new route has rendered, jump to its top (or anchor) and uncover.
  useEffect(() => {
    const el = layer.current;
    const p = pending.current ?? handoff;
    if (!el) return;
    if (!p || p.path !== pathname) {
      // Nothing pending here: never leave the entrance paused by a stale flag.
      if (!p && el.dataset.state === "idle") document.documentElement.classList.remove("pt-active");
      return;
    }
    if (!pending.current) {
      // A fresh layer after a remount: start fully covered, then uncover below.
      el.dataset.state = "hold";
      cover.current = el.animate([COVER[1], COVER[1]], { duration: 1, fill: "forwards" });
    }
    pending.current = null;
    handoff = null;
    const lenis = window.__lenis;
    lenis?.start();
    // Measure the new page first: Lenis still holds the old one's height and would stop short.
    lenis?.resize();
    const target = p.hash ? (shownAll<HTMLElement>(p.hash)[0] ?? null) : null;
    if (target && lenis) lenis.scrollTo(target as HTMLElement, { immediate: true, offset: -80 });
    else if (target) target.scrollIntoView();
    else if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);

    const t = window.setTimeout(uncover, 260);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <div id="pt-layer" ref={layer} data-state="idle" aria-hidden="true">
      <div className="pt-content flex flex-col items-center gap-5">
        <svg viewBox="0 0 32 32" fill="none" className="size-14 overflow-visible text-white">
          <path className="pt-link" pathLength={1} d="M12.5 18.5 19.5 13.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="9" cy="22" r="5" fill="currentColor" />
          <circle className="pt-node" cx="23" cy="10" r="5" fill="#3d7be0" />
        </svg>
        <span className="tag text-white/60">Connecting</span>
      </div>
    </div>
  );
}
