"use client";

import { memo, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

const LINKS = [
  { href: "/anatomy", label: "Anatomy" },
  { href: "/viewer", label: "3D Atelier" },
  { href: "/journal", label: "Journal" },
];

const MORE = [
  { href: "/compare", label: "Compare" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const ROW = "flex min-h-14 w-full touch-manipulation items-center justify-between font-display text-[1.625rem] font-light leading-none tracking-tight transition-colors active:text-brass aria-[current=page]:text-brass";

/*
  The phone and tablet menu. The five destinations fit one screen; collections and maisons
  fold out in place, one at a time; the account links stay under the thumb. It opens as a
  single layer (opacity and transform), so the phone only has to composite it.
*/
export const MobileMenu = memo(function MobileMenu({ open, brands, categories, onClose, pathname }) {
  const [section, setSection] = useState(null);

  useEffect(() => {
    if (!open) return;
    // The page behind can't be reached while the menu covers it.
    const behind = [document.getElementById("main"), document.querySelector("footer")].filter(Boolean);
    behind.forEach((el) => (el.inert = true));
    // Rotating a tablet can bring the desktop bar back: let go of the page.
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && onClose();
    wide.addEventListener("change", onWide);
    return () => {
      behind.forEach((el) => (el.inert = false));
      wide.removeEventListener("change", onWide);
    };
  }, [open, onClose]);

  const toggle = (key) => setSection((s) => (s === key ? null : key));
  const current = (href) => (pathname === href ? "page" : undefined);

  return (
    <div
      id="mobile-menu"
      className={`fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col bg-paper transition-[opacity,translate,visibility] ease-lux lg:hidden ${
        open ? "visible translate-y-0 opacity-100 duration-200" : "invisible -translate-y-2 opacity-0 duration-150"
      }`}
      inert={!open}
    >
      <nav aria-label="Mobile" className="shell min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6 pt-2">
        <ul className="divide-y divide-line">
          <Fold
            label="Watches"
            open={section === "watches"}
            onToggle={() => toggle("watches")}
            onClose={onClose}
            current={current}
            all={{ href: "/watches", label: "All watches" }}
            items={categories.map((c) => ({ href: `/collections/${c.slug}`, label: c.name }))}
          />
          <Fold
            label="Maisons"
            open={section === "maisons"}
            onToggle={() => toggle("maisons")}
            onClose={onClose}
            current={current}
            all={{ href: "/brands", label: "All maisons" }}
            items={brands.map((b) => ({ href: `/brands/${b.slug}`, label: b.name }))}
          />
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={onClose} className={ROW} aria-current={current(l.href)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-3 flex flex-wrap gap-x-7 border-t border-line pt-3 text-[0.9375rem] text-ink-soft">
          {MORE.map((l) => (
            <li key={l.href}>
              <Link href={l.href} prefetch={false} onClick={onClose} className="flex min-h-11 touch-manipulation items-center transition-colors active:text-brass aria-[current=page]:text-brass" aria-current={current(l.href)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="shell grid grid-cols-2 gap-3 border-t border-line pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-3.5">
        <Link href="/account" prefetch={false} onClick={onClose} className="btn btn-outline btn-sm">Account</Link>
        <Link href="/wishlist" prefetch={false} onClick={onClose} className="btn btn-outline btn-sm">Wishlist</Link>
      </div>
    </div>
  );
});

function Fold({ label, open, onToggle, onClose, current, all, items }) {
  const id = `menu-${label.toLowerCase()}`;
  return (
    <li>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className={ROW}>
        {label}
        <ChevronDown className={`size-5 text-stone transition-transform duration-300 ease-lux ${open ? "rotate-180" : ""}`} strokeWidth={1.3} aria-hidden />
      </button>
      <div id={id} className="expand" data-open={open} inert={!open}>
        <div>
          <ul className="grid grid-cols-2 gap-x-6 pb-4 text-[0.9375rem] text-ink-soft">
            {[all, ...items].map((l, i) => (
              <li key={l.href} className={i === 0 ? "col-span-2" : ""}>
                {/* Fetched ahead only once the group is open: closed, they would load on every page. */}
                <Link
                  href={l.href}
                  prefetch={open ? null : false}
                  onClick={onClose}
                  aria-current={current(l.href)}
                  className={`flex min-h-11 touch-manipulation items-center transition-colors active:text-brass aria-[current=page]:text-brass ${i === 0 ? "font-medium text-ink" : ""}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}
