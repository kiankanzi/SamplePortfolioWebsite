"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, Building2, FolderTree, Gauge, Image as ImageIcon, Inbox, Menu, Package, Settings, Shapes, Users, X } from "lucide-react";
import { Wordmark } from "@/components/brand/escape-wheel";
import { can } from "@/lib/auth/permissions";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: Gauge, exact: true },
  { href: "/admin/orders", label: "Orders", icon: Package, permission: "orders:read" },
  { href: "/admin/products", label: "Products", icon: Boxes, permission: "catalog:write" },
  { href: "/admin/brands", label: "Brands", icon: Building2, permission: "catalog:write" },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, permission: "catalog:write" },
  { href: "/admin/media", label: "Media", icon: ImageIcon, permission: "media:write" },
  { href: "/admin/models", label: "3D models", icon: Shapes, permission: "catalog:write" },
  { href: "/admin/messages", label: "Messages", icon: Inbox, permission: "orders:read" },
  { href: "/admin/users", label: "Users", icon: Users, permission: "users:read" },
  { href: "/admin/settings", label: "Settings", icon: Settings, permission: "settings:write" },
];

export function AdminNav({ user, unread = 0 }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Close the drawer when the route changes (adjusting state during render, not in an effect).
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpen(false);
  }
  const items = NAV.filter((n) => !n.permission || can(user, n.permission));
  const active = (n) => (n.exact ? pathname === n.href : pathname === n.href || pathname.startsWith(n.href + "/"));

  const list = (
    <ul className="grid gap-1">
      {items.map((n) => (
        <li key={n.href}>
          <Link
            href={n.href}
            aria-current={active(n) ? "page" : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
              active(n) ? "bg-surface-2 text-ivory" : "text-ivory-dim hover:bg-surface hover:text-ivory"
            }`}
          >
            <n.icon className={`size-4 ${active(n) ? "text-gold" : ""}`} strokeWidth={1.5} aria-hidden />
            {n.label}
            {n.href === "/admin/messages" && unread > 0 && <span className="num ml-auto text-xs text-gold">{unread}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-obsidian px-4 lg:hidden">
        <Link href="/admin" aria-label="Dashboard">
          <Wordmark className="gap-2.5" text="text-[0.86rem] tracking-[0.22em]" />
        </Link>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="admin-drawer" className="grid size-11 place-items-center" aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <nav
        id="admin-drawer"
        aria-label="Atelier"
        className={`fixed inset-x-0 bottom-0 top-14 z-30 overflow-y-auto bg-obsidian p-4 lg:sticky lg:top-0 lg:block lg:h-dvh lg:w-60 lg:shrink-0 lg:border-r lg:border-line lg:p-5 ${open ? "block" : "hidden"}`}
      >
        <Link href="/admin" className="mb-10 hidden px-3 pt-2 lg:block" aria-label="Dashboard">
          <Wordmark className="gap-2.5" text="text-[0.84rem] tracking-[0.22em]" />
          <span className="eyebrow mt-3 block text-[0.6rem] text-muted">Atelier</span>
        </Link>
        {list}
        <div className="mt-10 border-t border-line px-3 pt-6 text-xs text-muted">
          <p className="truncate text-ivory-dim">{user.name}</p>
          <p className="mt-1">{user.role === "ADMIN" ? "Administrator" : "Staff"}</p>
          <div className="mt-5 flex gap-4">
            <Link href="/" className="link hover:text-ivory">
              View store
            </Link>
            <SignOut />
          </div>
        </div>
      </nav>
    </>
  );
}

function SignOut() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className="link hover:text-ivory"
      onClick={async () => {
        setBusy(true);
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.replace("/admin/login");
      }}
    >
      Sign out
    </button>
  );
}
