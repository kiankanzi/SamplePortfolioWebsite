"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Heart, Search, ShoppingBag, User, X } from "lucide-react";
import { Wordmark } from "@/components/brand/escape-wheel";
import { useShopState } from "@/features/shop/shop-provider";
import { WarmLink } from "@/components/ui/warm-link";
import { useScrollLock } from "@/hooks/use-scroll-lock";

// `from` hides an entry on windows too narrow for it; those pages stay in the footer and menu.
const PRIMARY = [
  { href: "/brands", label: "Maisons" },
  { href: "/complications", label: "Complications" },
  { href: "/design", label: "Design your own" },
  { href: "/anatomy", label: "Anatomy" },
  { href: "/viewer", label: "3D Atelier", from: "hidden xl:block" },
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
  const timer = useRef(null);
  const openedAt = useRef(0);

  // Close any open panel on navigation.
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setPanel(null);
  }

  useEffect(() => {
    // The header leaves after a deliberate scroll down and returns on a short scroll up, so
    // small corrections don't make it flicker.
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY.current;
      setScrolled(y > 8);
      if (y < 320) setHidden(false);
      else if (delta > 12) setHidden(true);
      else if (delta < -8) setHidden(false);
      else return;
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
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);
  useScrollLock(panel === "menu" || panel === "search");
  useEffect(() => () => clearTimeout(timer.current), []);

  const openWatches = () => {
    clearTimeout(timer.current);
    if (panel !== "watches") openedAt.current = Date.now();
    setPanel("watches");
  };
  // A beat before opening, so crossing the bar on the way to something else doesn't trigger it.
  const intendWatches = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(openWatches, 90);
  };
  const scheduleClose = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPanel((p) => (p === "watches" ? null : p)), 180);
  };
  // The pointer or the focus has usually just opened the panel: the click that follows should not shut it.
  const clickWatches = () => {
    if (panel === "watches" && Date.now() - openedAt.current > 400) setPanel(null);
    else openWatches();
  };

  const solid = scrolled || panel;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 pr-[var(--scrollbar-w,0px)] transition-[translate,background-color,border-color,box-shadow] duration-300 ease-lux ${
          hidden && !panel ? "-translate-y-full has-focus-visible:translate-y-0" : "translate-y-0"
        } ${solid ? `border-b border-line bg-paper/90 backdrop-blur-md ${hidden && !panel ? "" : "shadow-[0_10px_30px_-24px_rgb(60_44_20/0.35)]"}` : "border-b border-transparent bg-transparent"}`}
        // The fixed point of every page change: see styles/motion.css.
        style={{ viewTransitionName: "site-header" }}
        onMouseLeave={scheduleClose}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setPanel((p) => (p === "watches" ? null : p));
        }}
      >
        {announcement && (
          <p className="flex h-[var(--announce-h)] items-center justify-center border-b border-line bg-linen px-4 text-center text-[0.8125rem] leading-snug text-ink-soft">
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
              data-active={pathname.startsWith("/watches") || pathname.startsWith("/collections")}
              className={`nav-link eyebrow relative inline-flex items-center gap-1.5 py-3 transition-colors hover:text-ink ${panel === "watches" || pathname.startsWith("/watches") ? "text-ink" : "text-ink-soft"}`}
              aria-expanded={panel === "watches"}
              aria-controls="watches-panel"
              onMouseEnter={intendWatches}
              onFocus={openWatches}
              onClick={clickWatches}
            >
              Watches
              <ChevronDown className={`size-3 transition-transform duration-300 ease-lux ${panel === "watches" ? "rotate-180" : ""}`} strokeWidth={1.6} aria-hidden />
            </button>
            {PRIMARY.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={scheduleClose}
                  className={`nav-link eyebrow relative py-3 transition-colors hover:text-ink ${item.from ?? ""} ${active ? "text-ink" : "text-ink-soft"}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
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
              className="flex h-11 min-w-11 touch-manipulation items-center justify-center gap-3 sm:ml-2 lg:hidden"
              aria-label={panel === "menu" ? "Close menu" : "Open menu"}
              aria-expanded={panel === "menu"}
              aria-controls="mobile-menu"
              onClick={() => setPanel((p) => (p === "menu" ? null : "menu"))}
            >
              <span aria-hidden className="eyebrow hidden text-ink-soft sm:inline">{panel === "menu" ? "Close" : "Menu"}</span>
              <span aria-hidden className="relative block h-3 w-6">
                <span className={`absolute left-0 h-px w-6 bg-ink transition-all duration-300 ease-lux ${panel === "menu" ? "top-1.5 rotate-45" : "top-0.5"}`} />
                <span className={`absolute left-0 h-px bg-ink transition-all duration-300 ease-lux ${panel === "menu" ? "top-1.5 w-6 -rotate-45" : "top-2.5 w-4"}`} />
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

      {/* The page dims a little behind the open menu. Never catches the pointer. */}
      <div aria-hidden className={`pointer-events-none fixed inset-0 z-40 hidden bg-ink/15 transition-opacity duration-300 ease-soft lg:block ${panel === "watches" ? "opacity-100" : "opacity-0"}`} />

      <SearchSheet open={panel === "search"} onClose={() => setPanel(null)} />
      <MobileMenu open={panel === "menu"} brands={brands} onClose={() => setPanel(null)} pathname={pathname} />
    </>
  );
}

function IconButton({ label, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="icon-btn">
      {children}
    </button>
  );
}

function IconLink({ href, label, count, children }) {
  return (
    <Link href={href} aria-label={count ? `${label}, ${count} item${count === 1 ? "" : "s"}` : label} className="icon-btn relative">
      {children}
      {count ? (
        <span key={count} className="num absolute right-1 top-1.5 grid animate-fade-in min-w-4 place-items-center rounded-full bg-brass px-1 text-[0.625rem] font-semibold leading-4 text-paper">{count}</span>
      ) : null}
    </Link>
  );
}

function AccountLink() {
  const { user } = useShopState();
  return (
    <IconLink href={user ? "/account" : "/login"} label={user ? `Account, ${user.name}` : "Sign in"}>
      <User className="size-[1.15rem]" strokeWidth={1.4} />
      {user ? <span aria-hidden className="absolute bottom-2 right-2.5 size-1 rounded-full bg-brass" /> : null}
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
      className={`absolute inset-x-0 top-full hidden border-b border-line bg-paper shadow-soft transition-[opacity,visibility,translate] ease-lux lg:block ${
        open ? "visible translate-y-0 opacity-100 duration-300" : "invisible -translate-y-2 opacity-0 duration-200"
      }`}
    >
      <div className="shell grid grid-cols-12 gap-10 py-12">
        <div className="col-span-3">
          <p className="eyebrow mb-6 text-stone">Collections</p>
          <ul className="space-y-3">
            {categories.map((c) => (
              <li key={c.slug}>
                <WarmLink href={`/collections/${c.slug}`} onClick={onClose} className="group flex items-baseline justify-between gap-4 text-ink-soft transition-colors hover:text-ink">
                  <span className="font-display text-xl transition-[translate] duration-300 ease-lux group-hover:translate-x-1">{c.name}</span>
                  <span className="num text-xs text-stone">{c.count}</span>
                </WarmLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-5">
          <p className="eyebrow mb-6 text-stone">Maisons</p>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3">
            {brands.map((b) => (
              <li key={b.slug}>
                <WarmLink href={`/brands/${b.slug}`} onClick={onClose} className="link text-[0.95rem] text-ink-soft transition-colors hover:text-ink">
                  {b.name}
                </WarmLink>
              </li>
            ))}
          </ul>
          <Link href="/watches" onClick={onClose} className="group eyebrow mt-10 inline-flex items-center gap-3 text-brass transition-colors hover:text-ink">
            All watches <ArrowRight className="size-3.5 transition-transform duration-300 ease-lux group-hover:translate-x-1" strokeWidth={1.5} />
          </Link>
        </div>
        {signature ? (
          <WarmLink href={`/watches/${signature.slug}`} onClick={onClose} className="group col-span-4 grid grid-cols-[1fr_auto] items-end gap-6 border-l border-line pl-10">
            <div>
              <p className="eyebrow mb-3 text-stone">In the window</p>
              <p className="font-display text-2xl leading-tight">{signature.name}</p>
              <span className="eyebrow mt-5 inline-flex items-center gap-2 text-brass">
                Discover <ArrowRight className="size-3.5 transition-transform duration-300 ease-lux group-hover:translate-x-1" strokeWidth={1.5} />
              </span>
            </div>
            <Image src={signature.mainImage} alt="" width={180} height={225} className="zoom h-auto w-[9rem]" sizes="160px" />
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
    if (!open) return;
    // Focus goes back to whatever opened the sheet.
    const opener = document.activeElement;
    const id = setTimeout(() => input.current?.focus({ preventScroll: true }), 60);
    return () => {
      clearTimeout(id);
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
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
      className={`fixed inset-0 z-[60] transition-[opacity,visibility] duration-300 ease-soft ${open ? "visible opacity-100" : "invisible opacity-0"}`}
    >
      <button type="button" aria-label="Close search" tabIndex={-1} className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative rounded-b-panel bg-paper shadow-float transition-transform duration-400 ease-lux ${open ? "translate-y-0" : "-translate-y-full"}`}>
        <div className="shell py-8 sm:py-14">
          <div className="flex items-center justify-between">
            <p className="eyebrow text-stone">Search</p>
            <button type="button" onClick={onClose} className="icon-btn -m-2" aria-label="Close search">
              <X className="size-5" strokeWidth={1.4} />
            </button>
          </div>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              go(new FormData(e.currentTarget).get("q") || "");
            }}
            className="group relative mt-4 flex items-center gap-4 border-b border-line-strong after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-brass after:transition-transform after:duration-400 after:ease-lux focus-within:after:scale-x-100"
          >
            <Search className="size-6 shrink-0 text-stone transition-colors group-focus-within:text-brass" strokeWidth={1.2} />
            <input
              ref={input}
              name="q"
              type="search"
              autoComplete="off"
              placeholder="Reference, maison, calibre…"
              enterKeyHint="search"
              className="h-16 w-full min-w-0 bg-transparent font-display text-2xl font-light tracking-tight outline-none placeholder:text-hush sm:h-20 sm:text-5xl"
              aria-label="Search watches"
            />
          </form>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="eyebrow w-full text-stone sm:mr-3 sm:w-auto">Often searched</span>
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => go(s)} className="chip chip-filled">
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
      className={`fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 overflow-y-auto bg-paper overscroll-contain transition-[opacity,visibility] duration-300 ease-soft lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
      aria-hidden={!open}
      inert={!open}
    >
      <nav aria-label="Mobile" className="shell flex min-h-full flex-col pb-10 pt-6">
        <ol className="border-t border-line">
          {links.map((l, i) => (
            <li
              key={l.href}
              className="border-b border-line"
              style={{
                // Lines follow one another in; on the way out they leave with the sheet.
                transition: open ? `opacity .3s ${0.025 * i}s var(--ease-soft), transform .4s ${0.025 * i}s var(--ease-lux)` : "opacity 0s .3s, transform 0s .3s",
                opacity: open ? 1 : 0,
                transform: open ? "none" : "translateY(10px)",
              }}
            >
              <Link href={l.href} onClick={onClose} className="flex items-baseline gap-5 py-4 transition-colors hover:text-brass active:text-brass aria-[current=page]:text-brass" aria-current={pathname === l.href ? "page" : undefined}>
                <span className="font-display text-[2rem] font-light leading-none tracking-tight">{l.label}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-8 grid grid-cols-2 gap-3">
          <Link href="/account" onClick={onClose} className="btn btn-outline btn-sm">Account</Link>
          <Link href="/wishlist" onClick={onClose} className="btn btn-outline btn-sm">Wishlist</Link>
        </div>
        <p className="eyebrow mb-4 mt-10 text-stone">Maisons</p>
        <ul className="grid grid-cols-2 gap-x-6 text-[0.9375rem] text-ink-soft">
          {brands.map((b) => (
            <li key={b.slug}>
              <WarmLink href={`/brands/${b.slug}`} onClick={onClose} className="flex min-h-11 items-center transition-colors hover:text-ink active:text-brass">{b.name}</WarmLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
