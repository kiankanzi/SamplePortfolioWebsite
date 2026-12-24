// The main sections, in the order the header and the mobile menu list them.
// `from` hides an entry on windows too narrow for it; those pages stay in the footer and menu.
export const PRIMARY = [
  { href: "/brands", label: "Maisons" },
  { href: "/complications", label: "Complications" },
  { href: "/design", label: "Design your own" },
  { href: "/anatomy", label: "Anatomy" },
  { href: "/viewer", label: "3D Atelier", from: "hidden xl:block" },
  { href: "/journal", label: "Journal" },
];

export const isAt = (pathname, href) => pathname === href || pathname.startsWith(`${href}/`);
