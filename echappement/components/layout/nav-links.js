const plate = (name) => `/editorial/plates/${name}.webp`;

// The four places where a watch is something to handle. One entry in the header, with pictures.
export const ATELIER = [
  { href: "/complications", label: "Complications", text: "A chronograph, a moon phase and a tourbillon you can work yourself.", image: plate("complications") },
  { href: "/design", label: "Design your own", text: "Pick the case, dial, hands and strap, and watch it come together.", image: "/editorial/designs/evening.webp", whole: true },
  { href: "/anatomy", label: "Anatomy", text: "Eleven parts, what each one does and what it is made of.", image: plate("anatomy") },
  { href: "/viewer", label: "3D Atelier", text: "Turn, light and open any watch in the catalogue.", image: "/editorial/anatomy-exploded.webp", whole: true },
];

// The main sections, in the order the mobile menu lists them.
export const PRIMARY = [{ href: "/brands", label: "Maisons" }, ...ATELIER, { href: "/journal", label: "Journal" }];

export const isAt = (pathname, href) => pathname === href || pathname.startsWith(`${href}/`);
