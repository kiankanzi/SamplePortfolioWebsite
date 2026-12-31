# Ravand (روند)

Site of Ravand, a web design and development studio, at https://ravand.dev. Persian (RTL) first,
with English, built with Next.js 16, React 19 and Tailwind CSS 4 and exported as static files.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Design and motion

A dark, immersive site (after ennisz.com and niceunderground.xyz): a particle world lives
behind every page and the interface floats above it in liquid glass.

- **Particle world** (`components/world/`): one Three.js point cloud fixed behind the page.
  Each section names the shape it wants with `data-world` (earth, rings, lattice, tunnel,
  stars, mark); the cloud holds a shape while its section is on screen and morphs into the
  next across the boundary. The Earth carries connection arcs from Tehran.
- **Liquid glass** (`.lg`, `.pill-*` in `app/globals.css`): blur and saturation, a lit rim,
  a highlight that follows the pointer, and on desktop Chromium real refraction through an
  SVG displacement filter (`components/fx-layer.tsx`). Solid surfaces under
  `prefers-reduced-transparency`.
- **Modifiers**: progressive blur at the screen edges, film grain, glowing headlines,
  labels that decode from random characters, a glass ring that trails the pointer.
- **Progress bar** (`components/scroll-progress.tsx`): a glass capsule with one segment per
  section (`data-label`), the percentage to the end and the current section; click to jump.
- **Fluid cards** (`components/fluid.tsx`): cards move with the scroll, settling at the
  middle of the screen and leaning with scroll speed, instead of playing an entrance.
- **Approach** (`components/sections/approach.tsx`): a pinned 3D story of the three
  project steps, scrubbed by scroll.
- **Plan and live site** (`components/plan-compare.tsx`): one project as a drawing laid over
  the finished page, with a handle to compare them. A native range input moves a clip.

Also: first-visit preloader, slanted page transitions, Lenis smooth scrolling, sections
that expand as glass sheets, text reveals that come and go. Everything respects
`prefers-reduced-motion`, and content stays visible without JavaScript.

## Chat assistant

The 3D logo in the corner opens a chat that answers in Persian and English. The page
(`components/chat/`, `lib/assistant.ts`) posts each question to the site's own PHP endpoint,
`public/api/chat.php`, and shows the answer as it is written. The endpoint adds the rules, the
company's facts and the earlier turns, and calls ParsPack AI Studio, or any API in OpenAI's
chat completions format. The API key and the facts live outside `public_html`.

- **Setup, key, tests and troubleshooting:** [`deploy/CHATBOT.md`](deploy/CHATBOT.md)
- **What it may say:** `deploy/ravand-chat-knowledge.md`
- **Its texts on the page:** `chat` in `lib/content.ts`
- **Look and motion:** the chat section of `app/globals.css` and `components/chat/panel.tsx`; its logo is `components/chat/orb.ts` (`ACTS` holds its short movements, `IDLE` the ones it plays by itself)

Without PHP (`npm run dev`, or a Vercel preview) the chat opens and says it isn't available.

## Languages and themes

- **Persian** (default, right to left) lives at the plain URLs: `/`, `/about`, `/projects`,
  `/contact`. **English** (left to right) lives under `/en`. Both are prerendered from
  `app/[lang]` into `out/fa/` and `out/en/`; `public/.htaccess` serves `out/fa/` at the plain
  URLs and redirects `/fa/…` (see Hosting).
- Copy is in `lib/content.ts`, one dictionary per language (`fa`, `en`) with the same shape;
  every page loads that file as part of its script. Copy that only Server Components use (the
  homepage's work, questions and contact sections) is in `lib/home-content.ts`, which never
  reaches the script. Server components read it with `getT()` (`lib/i18n-server.ts`, via
  `next/root-params`); client components with `useT()` (`components/i18n.tsx`). Link with
  `localePath()` / `useHref()` so English links keep the `/en` prefix.
- **Light and dark mode**: `html[data-theme]`, set before first paint from the visitor's last
  choice (dark by default). The colour tokens, glass, particle world and code field all
  follow it. The language switch and theme toggle sit in the header and the menu
  (`components/display-controls.tsx`).

## Glass and performance

- **Liquid glass** (`.lg`, `.pill-*` in `app/globals.css`) blurs only what its nearest
  faded, filtered, clipped or masked ancestor contains. So motion never fades or filters
  a parent of glass: reveals that hold glass only move, fluid cards fade their content
  while the pane keeps its full frost, and entrance animations leave no filter behind.
- **Loading**: every section below the first screen is its own Suspense boundary, so React
  hydrates the page in short pieces. The header and the first section have none, so they
  are in the first paint and nothing jumps. The loader is played by a small script in the
  page (`lib/preloader-script.ts`), so it does not wait for React. The logos of the
  technology strip are one cached file (`components/tech-icons.svg`). On a first load,
  sections below the first screen skip layout until the page is ready
  (`components/render-ahead.tsx`). The particle world and code field start
  after the loader, in idle time; the world morphs on the GPU. The 3D approach scene is
  built in quiet moments soon after load (in steps, shaders compiled one material at a
  time), never mid-scroll.
- **Entrance**: the first screen starts arriving while the loader's last frame is still up,
  with an easing that moves from the first frame, so there is no empty beat in between.
- **Phones and tablets (the lite tier)**: the head script marks touch-first devices and
  narrow screens with `html.fx-lite` before first paint (`lib/lite.ts`). A phone GPU pays
  for every blurred backdrop on every frame that changes what is behind it, so there:
  - blur stays on the header, the menu, the progress capsule and free-standing pills; cards
    are tinted glass (rim and highlight kept, a veil instead of the frost), the screen edges
    fade without blurring, the grain stands still, and entrances, reveals and the hero
    fade and move without blurring;
  - the particle world, the code field and the clock draw their ambient motion on one
    shared 30 fps beat (`slowTick`), so the page composites half as often at rest; the
    world and the 3D approach scene follow the full frame rate only while the page scrolls;
  - the 3D approach scene is lit without its reflection environment (the costliest step
    of its set-up) and uses one plain shader, with colours matched to the full version.
- **Everywhere**: the world stops drawing while the approach panel covers it
  (`data-world-rest`), its motion is timed rather than counted in frames (same speed at
  60 and 120 Hz), and labels and counters only touch the DOM when their text changes.
- **Canonical and language links** are absolute, on `https://ravand.dev` (set `SITE_URL`
  at build time to use another address).

## Brand

The logo is a ribbon folded into an R, beside the wordmark "Ravand".

- `public/brand/`: the logo as standalone SVG files, for use anywhere
  - `ravand-logo.svg`: full logo with the fold shading, white, for dark backgrounds
  - `ravand-logo-white.svg`, `ravand-logo-black.svg`: flat one-colour versions
  - `ravand-mark.svg`, `ravand-mark-white.svg`, `ravand-mark-shaded.svg`: the mark alone
  - `ravand-og.png`: the image shown when a link to the site is shared
- `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`: browser and home-screen icons
- `lib/brand.ts`: the same vectors for the site itself (header logo, preloader, particle world)

Every diagonal in the mark is 45 degrees and the bowl is a half circle. The wordmark is
Saira (SIL Open Font License) converted to outlines and widened to match the artwork, so no
font file is needed to show it. In Persian running text the name is written «روند» (in
guillemets), because روند is also an everyday word; see the Persian copywriting skill.

## Hosting (cPanel: Apache, PHP, MySQL)

The site is a static export (`output: "export"` in `next.config.ts`) served by Apache, with
small PHP endpoints for the contact form and the chat assistant.

**Build:** `npm run build` writes the whole site to `out/` (HTML, assets, `.htaccess`,
`api/`). Upload the **contents** of `out/` to `public_html/` (including the
hidden `.htaccess`), replacing the previous files.

**`public/.htaccess`** (copied into `out/`):
- HTTPS and the bare domain (`www.` redirects).
- Persian pages live in `out/fa/` but are served at the plain URLs (`/`, `/about/`); `/fa/…`
  redirects there. English stays under `/en/`. Page addresses end with a slash.
- Unknown addresses get the site's own "not found" page (`/fa/missing/`, `/en/missing/`).
- Year-long caching for hashed build files, no-cache for pages, gzip, security headers.
- `/.well-known/` is left alone, so cPanel's AutoSSL can issue the certificate.

**Contact form:** `public/api/contact.php` (PHP 7.4+, with `pdo_mysql` to save enquiries) validates each
enquiry, saves it to the `enquiries` table (created on first use) and emails it to
`support@ravand.dev`; the visitor's email is the reply-to. It sends through the login of
`no-reply@ravand.dev` (`smtp_*` settings) and falls back to PHP's `mail()`, which shared hosts
often block or drop. When an email is missing, look at `emailed` in the `enquiries` table (0 =
the server refused it) and at the `[contact]` lines in the PHP error log for the reason. A hidden
honeypot field drops bots, and one visitor can send 5 enquiries an hour. If the database
is down the enquiry is still emailed; if mail fails it is still saved; only when both fail
does the visitor see "not sent".

**Settings:** copy `deploy/ravand-config.sample.php` to your cPanel home folder, one level
**above** `public_html`, as `ravand-config.php`, and fill in the database name, user and
password (cPanel > MySQL Database Wizard), the `no-reply` mailbox password and the salt. It is never inside the website, so
it can't be downloaded. Create `support@ravand.dev` and `no-reply@ravand.dev` in cPanel >
Email Accounts.

**Local development:** `npm run dev` runs the pages; the form needs the PHP host (or any
Apache + PHP + MySQL setup serving `out/`), so in development it shows "not sent".

## Structure

- `app/[lang]/page.tsx`: homepage (hero, stats, brands, selected work, approach, questions, contact)
- `app/[lang]/about`, `app/[lang]/projects`, `app/[lang]/contact`: the other pages
- `public/api/contact.php`: the contact form endpoint (see Hosting)
- `public/api/chat.php`, `public/api/chat-core.php`: the chat assistant's endpoint and its parts
- `public/.htaccess`: Apache routing, caching and security headers (see Hosting)
- `deploy/ravand-config.sample.php`: settings template for the form and the chat (kept outside `public_html`)
- `deploy/CHATBOT.md`, `deploy/ravand-chat-knowledge.md`, `deploy/ravand-chat-check.php`: the assistant's setup guide, its facts, and a check to run on the server
- `app/[lang]/missing/`: the "page not found" page Apache serves for unknown addresses
- `components/world/`: the particle world behind every page
- `components/circuit-field.tsx`: dot-matrix "code" field with tracking boxes in the hero
- `components/preloader.tsx`, `components/page-transition.tsx`, `components/smooth-scroll.tsx`: load, page-change and scroll motion
- `components/reveal.tsx`, `components/fluid.tsx`, `components/scroll-panel.tsx`: text reveals, fluid cards, expanding section panels
- `components/sections/approach.tsx`, `components/approach-scene.ts`: the 3D approach story
- `app/globals.css`: design tokens (both themes), liquid glass, type scale and motion classes
- `lib/lite.ts`: the lite tier for phones and tablets, and the shared 30 fps beat
- `lib/content.ts`: all copy in Persian and English, the projects, and placeholder figures and brands
- `lib/home-content.ts`: copy of the homepage's work, questions and contact sections (server only)
- `components/sections/projects.tsx`, `questions.tsx`, `contact.tsx`: those sections. The work
  filter and the questions run without script
- `components/project-card.tsx`, `components/project-shot.tsx`: a project card (opens the live
  site in a new tab) and its screenshot in a browser frame
- `public/work/`: project screenshots, `<slug>-720.webp` and `<slug>-1280.webp` (16:10, the top
  of each site's home page). The projects named in `lib/home-content.ts` also have a `-560.webp`
  for the homepage grid; the featured one has `-1920.webp` and `-plan.svg`, a drawing on the
  same 1280 x 800 grid (made from the finished page)

## Placeholders to replace before launch

- Statistics and client brands in `lib/content.ts` (in both languages)
- Phone and address (the email is support@ravand.dev)
