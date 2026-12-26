"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Heart, Search, ShoppingBag, User, X } from "lucide-react";
import { Wordmark } from "@/components/brand/escape-wheel";
import { useShopState } from "@/features/shop/shop-provider";
import { WarmLink } from "@/components/ui/warm-link";
import { useScrollLock } from "@/hooks/use-scroll-lock";
import { MobileMenu } from "./mobile-menu";
import { ATELIER, isAt } from "./nav-links";

// The header reads the current path for active links. Routes whose params aren't known until a
// request (a watch added after the build, say) render HeaderFallback first: same header, no active link.
export function HeaderClient(props) {
  return <HeaderFrame {...props} pathname={usePathname()} />;
}

export function HeaderFallback(props) {
  return <HeaderFrame {...props} pathname="" />;
}

/*
  Two states of one bar. At the top of a page it has no ground of its own: ivory on the opening
  photograph, ink on the ivory pages. Once the page moves it becomes a charcoal pill that floats
  over whatever passes below, leaves on the way down and comes back on the way up. The pill is a
  layer behind the links that fades in, so nothing in the bar changes place.
*/
function HeaderFrame({ brands, categories, signature, announcement = null, pathname }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [panel, setPanel] = useState(null); // "watches" | "atelier" | "search" | "menu" | null
  // The menus are mounted when someone first reaches for them. Kept in the page while closed,
  // their links would preload every section, collection and maison behind every page.
  const [asked, setAsked] = useState({ watches: false, atelier: false, menu: false });
  const menuButton = useRef(null);
  const search = useRef(null);
  const lastY = useRef(0);
  const timer = useRef(null);
  const justOpened = useRef(null);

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
      setScrolled(y > 24);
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
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setPanel(null);
      if (panel === "menu") menuButton.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);
  useScrollLock(panel === "menu" || panel === "search");
  useEffect(() => () => clearTimeout(timer.current), []);

  const dropped = panel === "watches" || panel === "atelier";
  const closeDropped = () => setPanel((p) => (p === "watches" || p === "atelier" ? null : p));
  const ask = (key) => setAsked((a) => (a[key] ? a : { ...a, [key]: true }));
  const openPanel = (key) => {
    clearTimeout(timer.current);
    ask(key);
    if (panel !== key) {
      clearTimeout(justOpened.current);
      justOpened.current = setTimeout(() => (justOpened.current = null), 400);
    }
    setPanel(key);
  };
  // A beat before opening, so crossing the bar on the way to something else doesn't trigger it.
  const intend = (key) => {
    clearTimeout(timer.current);
    ask(key);
    timer.current = setTimeout(() => openPanel(key), dropped ? 0 : 90);
  };
  const scheduleClose = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(closeDropped, 180);
  };
  // The pointer or the focus has usually just opened the panel: the click that follows should not shut it.
  const clickPanel = (key) => {
    if (panel === key && !justOpened.current) setPanel(null);
    else openPanel(key);
  };

  const toggleMenu = () => {
    ask("menu");
    setPanel(panel === "menu" ? null : "menu");
  };
  // Focus has to move inside the tap itself, or iOS keeps the keyboard closed.
  const openSearch = () => {
    flushSync(() => setPanel("search"));
    search.current?.focus({ preventScroll: true });
  };

  const menu = panel === "menu";
  const floating = scrolled && !menu;
  const away = hidden && !panel;
  const dark = pathname === "/" || floating || menu;
  const opener = (key, label, at) => (
    <button
      type="button"
      data-active={at}
      className={`nav-link eyebrow relative inline-flex items-center gap-1.5 py-3 transition-colors hover:text-ink ${panel === key || at ? "text-ink" : "text-ink-soft"}`}
      aria-expanded={panel === key}
      aria-controls={asked[key] ? `${key}-panel` : undefined}
      onMouseEnter={() => intend(key)}
      onFocus={() => openPanel(key)}
      onClick={() => clickPanel(key)}
    >
      {label}
      <ChevronDown className={`size-3 transition-transform duration-300 ease-lux ${panel === key ? "rotate-180" : ""}`} strokeWidth={1.6} aria-hidden />
    </button>
  );
  const entry = (href, label) => {
    const active = isAt(pathname, href);
    return (
      <Link
        href={href}
        onMouseEnter={scheduleClose}
        className={`nav-link eyebrow relative py-3 transition-colors hover:text-ink ${active ? "text-ink" : "text-ink-soft"}`}
        aria-current={active ? "page" : undefined}
      >
        {label}
      </Link>
    );
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 pr-[var(--scrollbar-w,0px)] transition-[translate,color] duration-300 ease-lux ${dark ? "dark-band" : "text-ink"} ${menu ? "" : "bg-transparent"} ${
          away
            ? "-translate-y-[calc(100%+0.5rem)] has-focus-visible:-translate-y-[var(--announce-h,0px)]"
            : floating
              ? "-translate-y-[var(--announce-h,0px)]"
              : "translate-y-0"
        }`}
        // The fixed point of every page change: see styles/motion.css.
        style={{ viewTransitionName: "site-header" }}
        onMouseLeave={scheduleClose}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closeDropped();
        }}
      >
        {announcement && (
          <p className="dark-band flex h-[var(--announce-h)] items-center justify-center border-b border-line px-4 text-center text-[0.8125rem] leading-snug text-ink-soft">
            <span className="line-clamp-2 text-balance sm:truncate">{announcement}</span>
          </p>
        )}
        <div className="relative mx-auto max-w-[104rem]">
          <div
            aria-hidden
            className={`nav-pill absolute inset-y-2 rounded-full border border-line bg-paper transition-[opacity,scale] duration-300 ease-lux ${floating ? "opacity-100" : "scale-x-[1.015] opacity-0"}`}
          />
          <div className="shell relative flex h-[var(--nav-h)] items-center justify-between gap-3 sm:gap-6">
            {/* Fetched when reached for: the homepage is the heaviest page to preload behind every other. */}
            <WarmLink href="/" prefetch={false} className="relative z-10 -my-2 flex min-w-0 py-2" aria-label="Échappement, home">
              <Wordmark className="gap-2.5 sm:gap-3" text="text-[0.86rem] tracking-[0.2em] sm:text-[1.02rem] sm:tracking-[0.3em]" />
            </WarmLink>

            <nav aria-label="Primary" className="hidden items-center gap-8 whitespace-nowrap lg:flex xl:gap-11">
              {opener("watches", "Watches", pathname.startsWith("/watches") || pathname.startsWith("/collections"))}
              {entry("/brands", "Maisons")}
              {opener("atelier", "Atelier", ATELIER.some((a) => isAt(pathname, a.href)))}
              {entry("/journal", "Journal")}
              {entry("/compare", "Compare")}
            </nav>

            <div className="-mr-2 flex shrink-0 items-center sm:mr-0 sm:gap-1 lg:-mr-2.5">
              <IconButton label="Search" onClick={openSearch}>
                <Search className="size-[1.15rem]" strokeWidth={1.4} />
              </IconButton>
              {/* Phones keep these two in the menu, along its bottom edge. */}
              <span className="hidden sm:contents">
                <Suspense fallback={<IconLink href="/account" label="Account"><User className="size-[1.15rem]" strokeWidth={1.4} /></IconLink>}>
                  <AccountLink />
                </Suspense>
                <Suspense fallback={<IconLink href="/wishlist" label="Wishlist"><Heart className="size-[1.15rem]" strokeWidth={1.4} /></IconLink>}>
                  <WishlistLink />
                </Suspense>
              </span>
              <Suspense fallback={<IconLink href="/cart" label="Bag"><ShoppingBag className="size-[1.15rem]" strokeWidth={1.4} /></IconLink>}>
                <BagLink />
              </Suspense>
              <button
                ref={menuButton}
                type="button"
                className="flex h-11 min-w-11 touch-manipulation items-center justify-center gap-3 sm:ml-2 lg:hidden"
                aria-label={menu ? "Close menu" : "Open menu"}
                aria-expanded={menu}
                aria-controls={asked.menu ? "mobile-menu" : undefined}
                // Built as the finger lands, so the tap that follows only has to show it.
                onPointerDown={() => ask("menu")}
                onClick={toggleMenu}
              >
                <span aria-hidden className="eyebrow hidden text-ink-soft sm:inline">{menu ? "Close" : "Menu"}</span>
                <span aria-hidden className="relative block h-3 w-6">
                  <span className={`absolute left-0 top-0.5 h-px w-6 bg-ink transition-transform duration-300 ease-lux ${menu ? "translate-y-1 rotate-45" : ""}`} />
                  <span className={`absolute left-0 top-2.5 h-px w-6 bg-ink transition-transform duration-300 ease-lux ${menu ? "-translate-y-1 -rotate-45" : "-translate-x-1 scale-x-[0.6667]"}`} />
                </span>
              </button>
            </div>
          </div>

          {asked.watches && (
            <WatchesPanel open={panel === "watches"} brands={brands} categories={categories} signature={signature} onEnter={() => openPanel("watches")} onClose={() => setPanel(null)} />
          )}
          {asked.atelier && <AtelierPanel open={panel === "atelier"} pathname={pathname} onEnter={() => openPanel("atelier")} onClose={() => setPanel(null)} />}
        </div>
      </header>

      {/* The page dims a little behind an open menu. Never catches the pointer. */}
      <div aria-hidden className={`pointer-events-none fixed inset-0 z-40 hidden bg-ink/35 transition-opacity duration-300 ease-soft lg:block ${dropped ? "opacity-100" : "opacity-0"}`} />

      <SearchSheet open={panel === "search"} input={search} onClose={() => setPanel(null)} />
      {asked.menu && <MobileMenu open={menu} brands={brands} categories={categories} onClose={() => setPanel(null)} pathname={pathname} />}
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

// A menu hangs under the bar as a card of its own. The gap above it still belongs to it, so the
// pointer can cross on the way down.
function Panel({ id, open, onEnter, children }) {
  return (
    <div
      id={id}
      onMouseEnter={onEnter}
      className={`nav-pill absolute top-full hidden transition-[opacity,visibility,translate] ease-lux before:absolute before:inset-x-0 before:-top-3 before:h-3 starting:-translate-y-2 starting:opacity-0 lg:block ${
        open ? "visible translate-y-0 opacity-100 duration-300" : "invisible -translate-y-2 opacity-0 duration-200"
      }`}
    >
      <div className="dark-band rounded-panel border border-line">{children}</div>
    </div>
  );
}

function WatchesPanel({ open, brands, categories, signature, onEnter, onClose }) {
  return (
    <Panel id="watches-panel" open={open} onEnter={onEnter}>
      <div className="grid grid-cols-12 gap-10 p-10 xl:p-12">
        <div className="col-span-3">
          <p className="mb-6 text-sm text-stone">Collections</p>
          <ul className="space-y-2.5">
            {categories.map((c) => (
              <li key={c.slug}>
                <WarmLink href={`/collections/${c.slug}`} onClick={onClose} className="flex items-baseline justify-between gap-4 text-ink-soft transition-colors hover:text-ink">
                  <span className="font-display text-[1.375rem] leading-tight">{c.name}</span>
                  <span className="num text-xs text-stone">{c.count}</span>
                </WarmLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-5">
          <p className="mb-6 text-sm text-stone">Maisons</p>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3">
            {brands.map((b) => (
              <li key={b.slug}>
                <WarmLink href={`/brands/${b.slug}`} onClick={onClose} className="link text-[0.95rem] text-ink-soft transition-colors hover:text-ink">
                  {b.name}
                </WarmLink>
              </li>
            ))}
          </ul>
          <Link href="/watches" onClick={onClose} className="btn btn-outline btn-sm group mt-9">
            All watches <ArrowRight className="size-3.5 transition-transform duration-300 ease-lux group-hover:translate-x-1" strokeWidth={1.5} aria-hidden />
          </Link>
        </div>
        {signature ? (
          <WarmLink href={`/watches/${signature.slug}`} onClick={onClose} className="group relative col-span-4 flex min-h-72 items-end overflow-hidden rounded-tile bg-linen p-7">
            <Image src={signature.mainImage} alt="" width={360} height={450} className="zoom absolute -right-[4%] top-[6%] h-[112%] w-auto" sizes="22rem" />
            <span className="relative max-w-[8rem]">
              <span className="block text-sm text-stone">In the window</span>
              <span className="mt-2 block font-display text-2xl leading-tight transition-colors group-hover:text-brass">{signature.name}</span>
            </span>
          </WarmLink>
        ) : null}
      </div>
    </Panel>
  );
}

function AtelierPanel({ open, pathname, onEnter, onClose }) {
  return (
    <Panel id="atelier-panel" open={open} onEnter={onEnter}>
      <ul className="grid grid-cols-4 gap-4 p-4 xl:gap-5 xl:p-5">
        {ATELIER.map((a) => (
          <li key={a.href}>
            <Link href={a.href} onClick={onClose} aria-current={isAt(pathname, a.href) ? "page" : undefined} className="group block rounded-tile">
              <span className="relative block aspect-[8/5] overflow-hidden rounded-tile bg-linen">
                <Image src={a.image} alt="" fill sizes="22rem" className={`zoom ${a.whole ? "object-contain p-3" : "object-cover"}`} />
              </span>
              <span className="block px-1 pb-3 pt-4">
                <span className="block font-display text-[1.375rem] leading-tight transition-colors group-hover:text-brass group-aria-[current=page]:text-brass">{a.label}</span>
                <span className="mt-1.5 block text-sm text-ink-soft">{a.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const SUGGESTIONS = ["Submariner", "Speedmaster", "Royal Oak", "Nautilus", "Grand Seiko", "Chronograph", "Titanium"];

function SearchSheet({ open, input, onClose }) {
  const router = useRouter();
  useLayoutEffect(() => {
    if (!open) return;
    // Focus goes back to whatever opened the sheet.
    const opener = document.activeElement;
    return () => {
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
      inert={!open}
      className={`fixed inset-0 z-[60] duration-300 ease-soft ${open ? "visible opacity-100 transition-opacity" : "invisible opacity-0 transition-[opacity,visibility]"}`}
    >
      <button type="button" aria-label="Close search" tabIndex={-1} className="absolute inset-0 bg-ink/35" onClick={onClose} />
      <div className={`dark-band relative rounded-b-panel transition-transform duration-400 ease-lux ${open ? "translate-y-0" : "-translate-y-full"}`}>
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
              className="h-16 w-full min-w-0 bg-transparent font-display text-2xl outline-none placeholder:text-stone sm:h-20 sm:text-5xl"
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
