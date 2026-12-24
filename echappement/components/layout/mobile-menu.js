"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Heart, Search, ShoppingBag, User } from "lucide-react";
import { WarmLink } from "@/components/ui/warm-link";
import { useShopState } from "@/features/shop/shop-provider";
import { PRIMARY, isAt } from "./nav-links";

const MORE = [
  { href: "/compare", label: "Compare" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/*
  The menu on phones and tablets. Everything fits one phone screen: search on top, seven
  sections, and account, wishlist and bag along the bottom edge, under the thumb. Watches and
  Maisons open a second level that slides over the first, so the list never grows or scrolls away.

  It is mounted the first time the visitor reaches for the menu button (see header-client.js).
  Rendered while closed, its links would preload every section of the site on every page. Only
  transform and opacity move, and nothing waits its turn: the whole sheet is usable at once.
*/
export function MobileMenu({ open, ...props }) {
  // While the menu is open the page behind it is out of reach for the keyboard and for screen
  // readers. `inert` would do both, but it restyles every element of the page inside the tap,
  // which a phone feels; hiding it from the accessibility tree and turning focus back does not.
  useEffect(() => {
    if (!open) return;
    const page = [...document.querySelectorAll("#main, body footer")];
    page.forEach((el) => el.setAttribute("aria-hidden", "true"));
    const guard = (e) => {
      if (page.some((el) => el.contains(e.target))) document.querySelector("[aria-controls='mobile-menu']")?.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", guard);
    return () => {
      page.forEach((el) => el.removeAttribute("aria-hidden"));
      document.removeEventListener("focusin", guard);
    };
  }, [open]);

  return (
    <div
      id="mobile-menu"
      inert={!open}
      className={`fixed inset-x-0 bottom-0 top-[var(--header-h)] z-[45] transition-[opacity,visibility] duration-200 ease-soft starting:opacity-0 lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
    >
      <div aria-hidden onClick={props.onClose} className="absolute inset-0 touch-none bg-ink/30 max-sm:hidden" />
      <Sheet open={open} {...props} />
    </div>
  );
}

function Sheet({ open, brands, categories, pathname, onClose }) {
  const [level, setLevel] = useState(null); // null | "watches" | "maisons"
  const [last, setLast] = useState(null); // what the second level keeps showing while it slides away
  const back = useRef(null);
  const triggers = useRef({});

  const enter = (next) => {
    setLast(next);
    setLevel(next);
  };
  const leave = () => {
    setLevel(null);
    requestAnimationFrame(() => triggers.current[last]?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    if (level) back.current?.focus({ preventScroll: true });
  }, [level]);
  // Once it has faded away the menu goes back to its first level, ready for next time.
  useEffect(() => {
    if (open) return;
    const id = setTimeout(() => setLevel(null), 250);
    return () => clearTimeout(id);
  }, [open]);

  // Android's Back gesture steps out of the menu instead of leaving the page (Chrome and Edge).
  const step = useRef(null);
  useEffect(() => {
    step.current = level ? leave : onClose;
  });
  useEffect(() => {
    if (!open || !("CloseWatcher" in window)) return;
    const watcher = new window.CloseWatcher();
    watcher.onclose = () => step.current();
    return () => watcher.destroy();
  }, [open, level]);

  const sections = [{ level: "watches", label: "Watches", at: isAt(pathname, "/watches") || isAt(pathname, "/collections") }, ...PRIMARY.map((l) => ({ ...l, level: l.href === "/brands" ? "maisons" : null, at: isAt(pathname, l.href) }))];
  const row =
    "flex w-full flex-1 touch-manipulation items-center justify-between gap-4 text-left font-display text-[clamp(1.375rem,3.6svh,1.875rem)] font-light leading-none tracking-tight active:text-brass aria-[current=page]:text-brass data-at:text-brass";

  return (
    <div className="absolute inset-y-0 right-0 flex w-full flex-col overflow-hidden bg-paper sm:max-w-[26rem] sm:border-l sm:border-line">
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* First level */}
        <nav
          aria-label="Menu"
          inert={Boolean(level)}
          className={`absolute inset-0 flex flex-col overflow-y-auto overscroll-contain px-[var(--gutter)] pt-4 transition-[translate,opacity] duration-300 ease-lux sm:px-7 ${level ? "-translate-x-1/4 opacity-0" : ""}`}
        >
          <SearchField onDone={onClose} />
          <ul className="mt-3 flex flex-1 flex-col [@media(orientation:landscape)_and_(height<30rem)]:grid [@media(orientation:landscape)_and_(height<30rem)]:grid-cols-2 [@media(orientation:landscape)_and_(height<30rem)]:gap-x-8">
            {sections.map((s) => (
              <li key={s.label} className="flex max-h-[4.5rem] min-h-[2.875rem] flex-1 border-b border-line">
                {s.level ? (
                  <button
                    type="button"
                    ref={(el) => {
                      triggers.current[s.level] = el;
                    }}
                    onClick={() => enter(s.level)}
                    aria-expanded={level === s.level}
                    data-at={s.at || undefined}
                    className={row}
                  >
                    {s.label}
                    <ChevronRight className="size-5 shrink-0 text-stone" strokeWidth={1.3} aria-hidden />
                  </button>
                ) : (
                  <Link href={s.href} onClick={onClose} aria-current={s.at ? "page" : undefined} className={row}>
                    {s.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <ul className="-mx-3 flex shrink-0 py-2 text-[0.9375rem] text-ink-soft">
            {MORE.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={onClose} aria-current={pathname === l.href ? "page" : undefined} className="flex min-h-11 items-center px-3 active:text-brass aria-[current=page]:text-brass">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Second level. Its visibility only lags on the way out: focus moves in as it opens. */}
        {last && (
          <nav
            aria-label={last === "watches" ? "Watches" : "Maisons"}
            inert={!level}
            className={`absolute inset-0 overflow-y-auto overscroll-contain bg-paper px-[var(--gutter)] pb-6 pt-2 duration-300 ease-lux starting:translate-x-full sm:px-7 ${level ? "visible translate-x-0 transition-[translate]" : "invisible translate-x-full transition-[translate,visibility]"}`}
          >
            <button ref={back} type="button" onClick={leave} className="-ml-2 flex min-h-12 touch-manipulation items-center gap-2 px-2 text-[0.9375rem] text-ink-soft active:text-brass">
              <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden /> Menu
            </button>
            {last === "watches" ? (
              <ul className="mt-1 border-t border-line">
                <Entry href="/watches" name="All watches" pathname={pathname} onClick={onClose} />
                {categories.map((c) => (
                  <Entry key={c.slug} href={`/collections/${c.slug}`} name={c.name} count={c.count} pathname={pathname} onClick={onClose} />
                ))}
              </ul>
            ) : (
              <ul className="mt-1 grid grid-cols-2 gap-x-6 border-t border-line">
                <Entry href="/brands" name="All maisons" pathname={pathname} onClick={onClose} className="col-span-2" />
                {brands.map((b) => (
                  <Entry key={b.slug} href={`/brands/${b.slug}`} name={b.name} pathname={pathname} onClick={onClose} small />
                ))}
              </ul>
            )}
          </nav>
        )}
      </div>

      {/* From the tablet up the header has room for these. */}
      <div className="touch-none border-t border-line bg-linen pb-[env(safe-area-inset-bottom)] sm:hidden">
        <Suspense fallback={<Shortcuts pathname={pathname} />}>
          <ShopShortcuts pathname={pathname} onClick={onClose} />
        </Suspense>
      </div>
    </div>
  );
}

function Entry({ href, name, count, pathname, onClick, small = false, className = "" }) {
  return (
    <li className={`border-b border-line ${className}`}>
      <WarmLink
        href={href}
        onClick={onClick}
        aria-current={pathname === href ? "page" : undefined}
        className={`flex min-h-[3.125rem] touch-manipulation items-center justify-between gap-4 font-display leading-tight active:text-brass aria-[current=page]:text-brass ${small ? "text-base" : "text-xl font-light"}`}
      >
        {name}
        {count != null && <span className="num text-sm text-stone">{count}</span>}
      </WarmLink>
    </li>
  );
}

function SearchField({ onDone }) {
  const router = useRouter();
  return (
    <form
      role="search"
      action="/search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
        if (!q) return;
        onDone();
        router.push(`/search?q=${encodeURIComponent(q)}`);
      }}
      className="relative shrink-0"
    >
      <Search className="pointer-events-none absolute left-4 top-1/2 size-[1.125rem] -translate-y-1/2 text-stone" strokeWidth={1.4} aria-hidden />
      {/* 16px or larger, or iOS zooms the page when the field is tapped. */}
      <input name="q" type="search" autoComplete="off" enterKeyHint="search" placeholder="Search watches" aria-label="Search watches" className="h-12 w-full rounded-control border border-line-strong bg-field pl-11 pr-4 text-base placeholder:text-stone" />
    </form>
  );
}

function ShopShortcuts(props) {
  const { user, wishlist, cartCount } = useShopState();
  return <Shortcuts user={user} saved={wishlist.length} bag={cartCount} {...props} />;
}

function Shortcuts({ user, saved = 0, bag = 0, pathname, onClick }) {
  const items = [
    { href: user ? "/account" : "/login", label: user ? "Account" : "Sign in", Icon: User },
    { href: "/wishlist", label: "Wishlist", Icon: Heart, count: saved },
    { href: "/cart", label: "Bag", Icon: ShoppingBag, count: bag },
  ];
  return (
    <ul className="grid grid-cols-3">
      {items.map(({ href, label, Icon, count }) => (
        <li key={label}>
          <Link
            href={href}
            onClick={onClick}
            aria-label={count ? `${label}, ${count} item${count === 1 ? "" : "s"}` : undefined}
            aria-current={pathname === href ? "page" : undefined}
            className="flex h-16 touch-manipulation flex-col items-center justify-center gap-1.5 text-xs text-ink-soft active:text-brass aria-[current=page]:text-brass"
          >
            <span className="relative">
              <Icon className="size-5" strokeWidth={1.4} aria-hidden />
              {count ? <span className="num absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-brass px-1 text-center text-[0.625rem] font-semibold leading-4 text-paper">{count}</span> : null}
            </span>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
