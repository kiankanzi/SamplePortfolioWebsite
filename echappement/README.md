# Échappement

A fine-watch boutique and an explanation of how a watch works. Twelve maisons, ninety-six
references, an interactive 3D watch that comes apart into its eleven components, a shop
with bag, wishlist, comparison and checkout, and an atelier (admin) to run all of it.

Échappement is an invented store. Brand names appear as plain text only: no logos, no
brand photography, nothing printed on the dials but movement words. **Prices and stock
are demonstration values, and no payment is ever taken**: an order reserves the watch and
an advisor arranges payment by hand.

## Stack

- Next.js 16 App Router (JavaScript), React 19, Cache Components, `output: "standalone"`
- Tailwind CSS 4
- Three.js with React Three Fiber and Drei, and GSAP for taking the watch apart. Both are
  downloaded only when a visitor opens a 3D view
- PostgreSQL with Prisma 7 (`@prisma/adapter-pg`)
- Zod validation, Lucide icons, Sharp for image optimisation
- Authentication built in: scrypt password hashes, database sessions in an HttpOnly cookie,
  role-based permissions, same-origin checks and PostgreSQL-backed rate limits

Nothing depends on Vercel-only services: the same build runs on Vercel and on any Linux
host with Node.js.

This project lives in the `echappement/` folder of its repository and is independent of the
site at the repository root: it has its own `package.json`, lockfile, ESLint config and
`.gitignore`. Run every command below from inside `echappement/`.

## Requirements

- Node.js 20.9 or newer (22 LTS recommended)
- PostgreSQL 14 or newer

## Local development

```bash
cd echappement
npm install
cp .env.example .env          # then fill in DATABASE_URL, SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run db:deploy             # apply the migrations
npm run db:seed               # 12 maisons, 8 collections, 96 watches, 6 articles, demo orders, the first admin
npm run dev
```

Open http://localhost:3000 for the store and http://localhost:3000/admin for the atelier.
Sign in to the atelier with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then remove
`ADMIN_PASSWORD` from your environment. The seed upserts by slug, so running it again
updates the catalogue rather than duplicating it. To reset the administrator's password,
run the seed once with `ADMIN_RESET_PASSWORD=1`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (needs `DATABASE_URL`: pages are prerendered from the catalogue) |
| `npm run build:vercel` | Migrate, seed an empty database, then build (the Vercel build command) |
| `npm start` | Serve the build with `next start` |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Create a migration after changing `prisma/schema.prisma` (development) |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed the catalogue and the first administrator |

### Environment variables

Every variable is documented in [`.env.example`](.env.example). The required ones:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | At least 32 random characters; signs session tokens |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The first administrator, created by the seed (password 12+ characters) |
| `NEXT_PUBLIC_SITE_URL` | Public URL, for metadata, `sitemap.xml` and `robots.txt` |

Optional: `DATABASE_URL_UNPOOLED`, `DATABASE_POOL_MAX`, `ADMIN_NAME`, `ADMIN_RESET_PASSWORD`, `MEDIA_STORAGE`,
`MEDIA_LOCAL_DIR`, `PAYMENT_PROVIDER`, `COOKIE_SECURE`, `ALLOWED_ORIGINS`, `RENDER_STUDIO`.

## Deploying to Vercel

`vercel.json` sets the build command to `npm run build:vercel`, which runs, in order:

1. `prisma migrate deploy` (through `DATABASE_URL_UNPOOLED` when it is set, else `DATABASE_URL`);
2. `node prisma/seed.js --if-empty`: seeds the catalogue and demo orders only while the
   database has no brands, so later deploys keep what you edit in the admin. It also creates
   the first administrator from `ADMIN_EMAIL`/`ADMIN_PASSWORD`;
3. `next build`, which prerenders pages from the database.

Steps:

1. Import the repository as a new Vercel project and set **Root Directory** to `echappement`.
   The framework is detected as Next.js; leave the build settings as they are. The first
   deployment fails until the database and variables below exist; that is expected.
2. Add a Postgres database from the project's **Storage** tab (Neon), connected to the
   project. It adds `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct, used for
   migrations). Another provider works too: set `DATABASE_URL`, and `DATABASE_URL_UNPOOLED`
   if `DATABASE_URL` goes through a transaction-mode pooler.
3. Add the environment variables: `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`,
   `DATABASE_POOL_MAX=3`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ characters) and optionally
   `ADMIN_NAME`. Leave `MEDIA_STORAGE` unset: it defaults to `database` on Vercel, because
   functions have no persistent disk.
4. Deploy, then sign in at `/admin`. Remove `ADMIN_PASSWORD` from the project afterwards.

To reset the catalogue and demo data to the seed, run `npm run db:seed` from your machine
with the production `DATABASE_URL`. It overwrites prices, stock and text of seeded watches.

## Deploying to a Linux server (Node.js)

The build produces a self-contained server in `.next/standalone`.

```bash
cd echappement
npm ci
npm run db:deploy
npm run db:seed                      # first deploy only
npm run build
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
```

Run it with your environment variables set (systemd, PM2, Docker…):

```bash
PORT=3000 HOSTNAME=127.0.0.1 node .next/standalone/server.js
```

A systemd unit, for example:

```ini
[Unit]
Description=Echappement
After=network.target postgresql.service

[Service]
WorkingDirectory=/srv/echappement/echappement/.next/standalone
ExecStart=/usr/bin/node server.js
EnvironmentFile=/etc/echappement.env
Environment=PORT=3000 HOSTNAME=127.0.0.1 NODE_ENV=production
Restart=always
User=echappement

[Install]
WantedBy=multi-user.target
```

Put a reverse proxy (nginx, Caddy) in front for TLS, and pass `X-Forwarded-For` so rate
limits see the client's address. Allow request bodies of at least 4 MB
(`client_max_body_size 4m` in nginx): uploads are sent in 3 MB chunks.

Notes:

- Uploaded media are stored on disk by default. Point `MEDIA_LOCAL_DIR` to an absolute path
  outside the release directory (for example `/var/lib/echappement/media`), so uploads
  survive redeploys. Or set `MEDIA_STORAGE=database`.
- If a `.env` file exists at build time, Next.js copies it into `.next/standalone`. On a
  server, prefer an `EnvironmentFile` or the host's secret settings, and keep `.env` out of
  any archive you distribute.
- Session cookies are `Secure` in production, so serve the site over HTTPS.

## How it works

### The 3D watch

`features/watch3d` builds a procedural watch from a product's `appearance` settings (case
shape and metal, bezel, dial colour and finish, indices, hands, strap, sub-dials, date).
Its eleven components are separate meshes, so the viewer and the anatomy page can explode
the watch, select a part, dim the rest and play the sequence forwards or backwards. One
unit is 10 mm, and each watch is built at its real case diameter.

Uploaded GLB/GLTF models (Draco and Meshopt compression supported; decoders are served
from `/draco`) can replace the procedural watch. A single mesh can't be taken apart, so a
model only drives the exploded view once at least three of its named nodes are mapped to
components in **Atelier → 3D models**. Unmapped models are shown whole.

### Where 3D runs, and where it doesn't

Live 3D is for turning, opening or building a watch. Everywhere else the site shows studio
renders of the same models. A new section should follow the same rule.

| Page | 3D starts |
| --- | --- |
| 3D Atelier, Design your own | when the page opens: the model is the page |
| Product, Anatomy, home ("Inside the watch"), tourbillon | when the visitor presses the button |
| Everything else | never |

- `hasWebGL()` (`hooks/use-webgl.js`) starts the graphics driver, so call it when the button is
  pressed, not when the page loads.
- `Pace` in `features/watch3d/watch-stage.js` decides when to draw: at full rate while something
  moves, 16 to 30 times a second at rest, not at all out of view. If frames are late it lowers
  the resolution.
- A vertical swipe on a 3D view scrolls the page; a sideways one turns the watch.

### Motion

- `styles/motion.css` holds what every page shares: titles rise once, pages crossfade. Transform
  and opacity only, no loops. Visitors who ask for reduced motion get the finished state.
- The homepage also uses [Motion](https://motion.dev). `components/motion/scroll.js` has the
  scroll-linked pieces (`Drift` for the slow pictures, `Widen` for the dark bands that open,
  `Rise` for things that settle in); they run on the browser's own scroll timeline, so scrolling
  never waits for them. `components/motion/swap.js` exchanges one picture for another. All of it
  uses Motion's small core (`motion`, `motion/mini`, `motion/react-mini`): the `<motion.div>`
  components bring 25 KB more, and nothing here needs them. No other page loads any of it.
- `components/react-bits/tilted-card.js` is adapted from [React Bits](https://reactbits.dev) and
  used once, on the leading watch. Its licence is in that folder: keep the file with the code.
- Links to watches, maisons, collections and articles use `components/ui/warm-link.js`, which
  fetches the page on hover, focus or touch so the transition runs in one piece.
- Scrolling is the browser's own. Links within a page glide with CSS `scroll-behavior`.

### Keeping pages light

- Next preloads every link that is on the page, hidden ones included. Menus, drawers and trays
  are therefore mounted when someone first reaches for them (`header-client.js`,
  `mobile-menu.js`, `catalog-filters.js`), not kept in the page closed.
- `inert` on a large part of the page restyles all of it. Inside a tap, prefer `aria-hidden`
  plus a focus guard, as in `mobile-menu.js`.
- Pass client components the fields they use, not whole records.
- Hover pictures are `display: none` on touch screens, so phones never download them.

### Complications and the design tool

- `/complications`: the instruments are in `features/complications`; the calendar and moon
  arithmetic is in `lib/horology.js` (`node scripts/test-horology.mjs`).
- `/design`: options, link format and matching are in `features/design/design.js`
  (`node scripts/test-design.mjs`). Shared links store positions in the option lists, so add new
  options at the **end** of a list. Designs are saved in the visitor's browser, and "Send to an
  advisor" arrives in **Atelier → Messages**.

### Service pages

`/care`, `/shipping`, `/faq`, `/privacy` and `/terms` describe this demonstration. Have the last
two reviewed by a lawyer before trading for real, and update the privacy page whenever the code
starts to store something new.

### The homepage

`app/(site)/page.js` reads the catalogue and passes each section only what it shows. The nine
sections are in `features/home`; the header and footer are in `components/layout`.

- Dark sections carry the class `dark-band`, which gives the design tokens their charcoal values.
  Buttons, links and rules inside follow by themselves (`styles/globals.css`).
- The photographs are listed in `features/home/photos.js`. Each shows a watch from the catalogue
  and is tied to it by slug: a watch that is unpublished drops out of its section.
- The watch in "Inside the watch" is the one chosen in **Atelier → Settings**; best sellers,
  counts, prices, maisons and articles all come from the database.

### Photographs

The homepage photographs and the journal covers (`public/editorial/home`) are our own 3D watches,
lit and shot in Blender. `scripts/photography/README.md` has the steps.

### Product images

The studio renders in `public/products` and `public/editorial` are made from the same
procedural models. To re-render them, start the dev server and run:

```bash
node scripts/render-products.mjs --base=http://localhost:3000            # all four views for every watch
node scripts/render-products.mjs --only=rolex-submariner-date-126610ln --force
node scripts/render-products.mjs --angles=none --editorial               # journal covers and posters only
node scripts/render-products.mjs --angles=none --designs                 # starting points of the design tool
node scripts/render-tourbillon.mjs --base=http://localhost:3000          # the still on the Complications page
node scripts/render-plates.mjs --base=http://localhost:3000 --only=maisons --force   # close-ups behind page titles
```

The close-ups are described in `features/watch3d/plates.js`. A maison or collection without one
gets a plain opening, so nothing breaks when you add one in the admin.

The studio is lit for a page of paper and linen (`features/watch3d/studio-lights.js`): a pale
room, because steel only looks like steel when it mirrors something bright, with dark cards that
draw the edges. The live 3D scenes use the same light, so change it and re-render together. All
pages of one browser share a graphics process: to go faster, run the script twice with
different `--only` lists instead of raising `--concurrency`.

In production, `/studio` returns 404 unless `RENDER_STUDIO=1` is set for both the build and the server.

### Shop

- Bag and wishlist are kept per visitor (cookie) and merged into the account on sign-in.
- Checkout needs an account. It checks stock again inside a transaction and reserves the
  pieces with a conditional decrement, so two clients can't buy the last piece twice.
  The order is created **pending payment**; cancelling it returns the stock.
- `services/payments.js` is the integration point for a real gateway. The only provider is
  `manual`: it shows payment instructions and never marks an order paid. Staff record
  payment in **Atelier → Orders**, and only allowed status transitions are offered.

### Atelier (admin)

`/admin`: dashboard, orders, products (with gallery, specification, a live 3D preview of
the appearance settings and an optional GLB), maisons, collections, media library (chunked
uploads, file signatures checked, SVG refused), 3D models with part mapping, messages,
users and settings (announcement bar, featured watch, contact details).

| Role | Access |
| --- | --- |
| `ADMIN` | Everything, including users and settings |
| `STAFF` | Catalogue, media, 3D models, orders, messages; can view users |
| `CUSTOMER` | No admin access |

Every permission is checked on the server, in the route handler or the page, not only in
the interface.

## Project layout

```
app/(site)   storefront pages              app/admin   atelier pages
app/api      route handlers                app/media   uploaded media
components   shared UI                     features    feature modules (watch3d, shop, admin, home…)
services     data access and rules         lib         db, auth, validation, http helpers
prisma       schema, migrations, seed      scripts     product render script
```
