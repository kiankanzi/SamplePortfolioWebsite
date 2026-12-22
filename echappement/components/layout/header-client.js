"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Heart, Search, ShoppingBag, User, X } from "lucide-react";
import { Wordmark } from "@/components/brand/escape-wheel";
import { useShopState } from "@/features/shop/shop-provider";
import { WarmLink } from "@/components/ui/warm-link";

// `from` hides an entry on windows too narrow for it; those pages stay in the footer and menu.
const PRIMARY = [
  { href: "/brands", label: "Maisons" },
  { href: "/complications", label: "Complications" },
  { href: "/design", label: "Design" },
  { href: "/anatomy", label: "Anatomy", from: "hidden xl:block" },
  { href: "/viewer", label: "3D Atelier", from: "hidden 2xl:block" },
  { href: "/journal", label: "Journal" },
];

// The header reads the current path for active links. Routes whose params aren't known until a
// request (a watch added after the build, say) render HeaderFallback first: same header, no active link.
export function HeaderClient(props) {
  return <HeaderFrame {...props} pathname={usePathname()} />;
}

export function HeaderFallback(props) {
  return <HeaderFrame {...props} pathname="" />;
}

function HeaderFrame({ brands, categories, signature, announcement = null, pathname }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [panel, setPanel] = useState(null); // "watches" | "search" | "menu" | null
  const lastY = useRef(0);
  const closeTimer = useRef(null);

  // Close any open panel on navigation.
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setPanel(null);
  }

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      setHidden(y > 320 && y > lastY.current + 4);
      if (y < lastY.current - 4 || y < 320) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e) => e.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", onKey);
    const lock = panel === "menu" || panel === "search";
    if (lock) document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [panel]);

  const openWatches = () => {
    clearTimeout(closeTimer.current);
    setPanel("watches");
  };
  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setPanel((p) => (p === "watches" ? null : p)), 180);
  };

  const solid = scrolled || panel;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-lux)] ${
          hidden && !panel ? "-translate-y-full" : "translate-y-0"
        } ${solid ? "border-b border-line bg-obsidian/95" : "border-b border-transparent bg-transparent"}`}
        // The fixed point of every page change: see styles/motion.css.
        style={{ viewTransitionName: "site-header" }}
        onMouseLeave={scheduleClose}
      >
        {announcement && (
          <p className="flex h-[var(--announce-h)] items-center justify-center border-b border-line bg-ink px-4 text-center text-[0.7rem] leading-snug tracking-[0.04em] text-ivory-dim sm:tracking-[0.06em]">
            <span className="line-clamp-2 sm:truncate">{announcement}</span>
          </p>
        )}
        <div className="shell flex h-[var(--nav-h)] items-center justify-between gap-3 sm:gap-6">
          <Link href="/" className="relative z-10 -my-2 min-w-0 py-2" aria-label="Échappement, home">
            <Wordmark className="gap-2.5 sm:gap-3" text="text-[0.86rem] tracking-[0.2em] sm:text-[1.02rem] sm:tracking-[0.3em]" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 whitespace-nowrap lg:flex xl:gap-9">
            <button
              type="button"
              className={`eyebrow relative py-3 transition-colors hover:text-ivory ${panel === "watches" || pathname.startsWith("/watches") ? "text-ivory" : "text-ivory-dim"}`}
              aria-expanded={panel === "watches"}
              aria-controls="watches-panel"
              onMouseEnter={openWatches}
              onFocus={openWatches}
              onClick={() => setPanel((p) => (p === "watches" ? null : "watches"))}
            >
              Watches
            </button>
            {PRIMARY.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={scheduleClose}
                  className={`eyebrow relative py-3 transition-colors hover:text-ivory ${item.from ?? ""} ${active ? "text-ivory" : "text-ivory-dim"}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                  {active ? <span aria-hidden className="absolute inset-x-0 -bottom-0.5 h-px bg-gold" /> : null}
                </Link>
              );
            })}
          </nav>

          <div className="-mr-2 flex shrink-0 items-center sm:mr-0 sm:gap-2 lg:gap-0 xl:gap-2">
            <IconButton label="Search" onClick={() => setPanel("search")}>
              <Search className="size-[1.15rem]" strokeWidth={1.4} />
            </IconButton>
            <Suspense fallback={<IconLink href="/account" label="Account"><User className="size-[1.15rem]" strokeWidth={1.4} /></IconLink>}>
              <AccountLink />
            </Suspense>
            <span className="hidden sm:contents">
              <Suspense fallback={<IconLink href="/wishlist" label="Wishlist"><Heart className="size-[1.15rem]" strokeWidth={1.4} /></IconLink>}>
                <WishlistLink />
              </Suspense>
            </span>
            <Suspense fallback={<IconLink href="/cart" label="Bag"><ShoppingBag className="size-[1.15rem]" strokeWidth={1.4} /></IconLink>}>
              <BagLink />
            </Suspense>
            <button
              type="button"
              className="flex h-11 min-w-11 items-center justify-center gap-3 sm:ml-2 lg:hidden"
              aria-label={panel === "menu" ? "Close menu" : "Open menu"}
              aria-expanded={panel === "menu"}
              aria-controls="mobile-menu"
              onClick={() => setPanel((p) => (p === "menu" ? null : "menu"))}
            >
              <span aria-hidden className="eyebrow hidden text-ivory-dim sm:inline">{panel === "menu" ? "Close" : "Menu"}</span>
              <span aria-hidden className="relative block h-3 w-6">
                <span className={`absolute left-0 h-px w-6 bg-ivory transition-transform duration-500 ${panel === "menu" ? "top-1.5 rotate-45" : "top-0.5"}`} />
                <span className={`absolute left-0 h-px bg-ivory transition-all duration-500 ${panel === "menu" ? "top-1.5 w-6 -rotate-45" : "top-2.5 w-4"}`} />
              </span>
            </button>
          </div>
        </div>

        <WatchesPanel
          open={panel === "watches"}
          brands={brands}
          categories={categories}
          signature={signature}
          onEnter={openWatches}
          onClose={() => setPanel(null)}
        />
      </header>

      <SearchSheet open={panel === "search"} onClose={() => setPanel(null)} />
      <MobileMenu open={panel === "menu"} brands={brands} onClose={() => setPanel(null)} pathname={pathname} />
    </>
  );
}

function IconButton({ label, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="grid size-11 place-items-center text-ivory-dim transition-colors hover:text-ivory">
      {children}
    </button>
  );
}

function IconLink({ href, label, count, children }) {
  return (
    <Link href={href} aria-label={count ? `${label}, ${count} item${count === 1 ? "" : "s"}` : label} className="relative grid size-11 place-items-center text-ivory-dim transition-colors hover:text-ivory">
      {children}
      {count ? (
        <span className="num absolute right-1 top-1.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.625rem] font-semibold leading-4 text-obsidian">{count}</span>
      ) : null}
    </Link>
  );
}

function AccountLink() {
  const { user } = useShopState();
  return (
    <IconLink href={user ? "/account" : "/login"} label={user ? `Account, ${user.name}` : "Sign in"}>
      <User className="size-[1.15rem]" strokeWidth={1.4} />
      {user ? <span aria-hidden className="absolute bottom-2 right-2.5 size-1 rounded-full bg-gold" /> : null}
    </IconLink>
  );
}

function WishlistLink() {
  const { wishlist } = useShopState();
  return (
    <IconLink href="/wishlist" label="Wishlist" count={wishlist.length}>
      <Heart className="size-[1.15rem]" strokeWidth={1.4} />
    </IconLink>
  );
}

function BagLink() {
  const { cartCount } = useShopState();
  return (
    <IconLink href="/cart" label="Bag" count={cartCount}>
      <ShoppingBag className="size-[1.15rem]" strokeWidth={1.4} />
    </IconLink>
  );
}

function WatchesPanel({ open, brands, categories, signature, onEnter, onClose }) {
  return (
    <div
      id="watches-panel"
      onMouseEnter={onEnter}
      className={`absolute inset-x-0 top-full hidden border-b border-line bg-obsidian transition-[opacity,visibility,transform] duration-500 ease-[var(--ease-lux)] lg:block ${
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
      }`}
    >
      <div className="shell grid grid-cols-12 gap-10 py-12">
        <div className="col-span-3">
          <p className="eyebrow mb-6 text-muted">Collections</p>
          <ul className="space-y-3">
            {categories.map((c) => (
              <li key={c.slug}>
                <WarmLink href={`/collections/${c.slug}`} onClick={onClose} className="group flex items-baseline justify-between gap-4 text-ivory-dim transition-colors hover:text-ivory">
                  <span className="font-display text-xl [font-variation-settings:'opsz'_36]">{c.name}</span>
                  <span className="num text-xs text-muted">{c.count}</span>
                </WarmLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-5">
          <p className="eyebrow mb-6 text-muted">Maisons</p>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3">
            {brands.map((b) => (
              <li key={b.slug}>
                <WarmLink href={`/brands/${b.slug}`} onClick={onClose} className="link text-[0.95rem] text-ivory-dim transition-colors hover:text-ivory">
                  {b.name}
                </WarmLink>
              </li>
            ))}
          </ul>
          <Link href="/watches" onClick={onClose} className="eyebrow mt-10 inline-flex items-center gap-3 text-gold transition-colors hover:text-gold-soft">
            All watches <ArrowRight className="size-3.5" strokeWidth={1.5} />
          </Link>
        </div>
        {signature ? (
          <WarmLink href={`/watches/${signature.slug}`} onClick={onClose} className="group col-span-4 grid grid-cols-[1fr_auto] items-end gap-6 border-l border-line pl-10">
            <div>
              <p className="eyebrow mb-3 text-muted">In the window</p>
              <p className="font-display text-2xl leading-tight [font-variation-settings:'opsz'_48]">{signature.name}</p>
              <span className="eyebrow mt-5 inline-flex items-center gap-2 text-gold">
                Discover <ArrowRight className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" strokeWidth={1.5} />
              </span>
            </div>
            <Image src={signature.mainImage} alt="" width={180} height={225} className="h-auto w-[9rem] transition-transform duration-700 group-hover:scale-[1.03]" sizes="160px" />
          </WarmLink>
        ) : null}
      </div>
    </div>
  );
}

const SUGGESTIONS = ["Submariner", "Speedmaster", "Royal Oak", "Nautilus", "Grand Seiko", "Chronograph", "Titanium"];

function SearchSheet({ open, onClose }) {
  const router = useRouter();
  const input = useRef(null);
  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 60);
  }, [open]);
  const go = (q) => {
    if (!q.trim()) return;
    onClose();
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search the boutique"
      className={`fixed inset-0 z-[60] transition-[opacity,visibility] duration-500 ${open ? "visible opacity-100" : "invisible opacity-0"}`}
    >
      <button type="button" aria-label="Close search" tabIndex={-1} className="absolute inset-0 bg-ink/80" onClick={onClose} />
      <div className={`relative border-b border-line bg-obsidian transition-transform duration-700 ease-[var(--ease-lux)] ${open ? "translate-y-0" : "-translate-y-full"}`}>
        <div className="shell py-8 sm:py-14">
          <div className="flex items-center justify-between">
            <p className="eyebrow text-muted">Search</p>
            <button type="button" onClick={onClose} className="-m-2 grid size-11 place-items-center text-ivory-dim hover:text-ivory" aria-label="Close search">
              <X className="size-5" strokeWidth={1.4} />
            </button>
          </div>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              go(new FormData(e.currentTarget).get("q") || "");
            }}
            className="mt-4 flex items-center gap-4 border-b border-line-strong focus-within:border-gold"
          >
            <Search className="size-6 shrink-0 text-muted" strokeWidth={1.2} />
            <input
              ref={input}
              name="q"
              type="search"
              autoComplete="off"
              placeholder="Reference, maison, calibre…"
              className="h-20 w-full bg-transparent font-display text-3xl outline-none placeholder:text-graphite sm:text-5xl [font-variation-settings:'opsz'_72]"
              aria-label="Search watches"
            />
          </form>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="eyebrow text-muted">Often searched</span>
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => go(s)} className="link text-sm text-ivory-dim hover:text-ivory">
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileMenu({ open, brands, onClose, pathname }) {
  const links = [
    { href: "/watches", label: "All watches" },
    { href: "/brands", label: "Maisons" },
    { href: "/complications", label: "Complications" },
    { href: "/design", label: "Design your own" },
    { href: "/anatomy", label: "Anatomy" },
    { href: "/viewer", label: "3D Atelier" },
    { href: "/compare", label: "Compare" },
    { href: "/journal", label: "Journal" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    <div
      id="mobile-menu"
      className={`fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 overflow-y-auto bg-obsidian transition-[opacity,visibility] duration-500 lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
      aria-hidden={!open}
      inert={!open}
    >
      <nav aria-label="Mobile" className="shell flex min-h-full flex-col pb-10 pt-6">
        <ol className="border-t border-line">
          {links.map((l, i) => (
            <li
              key={l.href}
              className="border-b border-line"
              style={{ transition: `opacity .6s ${0.04 * i + 0.1}s, transform .8s ${0.04 * i + 0.1}s var(--ease-lux)`, opacity: open ? 1 : 0, transform: open ? "none" : "translateY(12px)" }}
            >
              <Link href={l.href} onClick={onClose} className="flex items-baseline gap-5 py-4" aria-current={pathname === l.href ? "page" : undefined}>
                <span className="num w-6 text-xs text-gold">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[2rem] leading-none [font-variation-settings:'opsz'_60]">{l.label}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-8 grid grid-cols-2 gap-3">
          <Link href="/account" onClick={onClose} className="btn btn-outline btn-sm">Account</Link>
          <Link href="/wishlist" onClick={onClose} className="btn btn-outline btn-sm">Wishlist</Link>
        </div>
        <p className="eyebrow mb-4 mt-10 text-muted">Maisons</p>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-ivory-dim">
          {brands.map((b) => (
            <li key={b.slug}>
              <WarmLink href={`/brands/${b.slug}`} onClick={onClose}>{b.name}</WarmLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
