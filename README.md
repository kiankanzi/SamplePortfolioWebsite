# Sample Portfolio Website

Persian (RTL) portfolio site for a web design and development agency, built with Next.js 16, React 19 and Tailwind CSS 4.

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

Also: first-visit preloader, slanted page transitions, Lenis smooth scrolling, sections
that expand as glass sheets, text reveals that come and go. Everything respects
`prefers-reduced-motion`, and content stays visible without JavaScript.

## Languages and themes

- **Persian** (default, right to left) lives at the plain URLs: `/`, `/about`, `/projects`,
  `/contact`. **English** (left to right) lives under `/en`. Both are prerendered from
  `app/[lang]`; `proxy.ts` rewrites the plain URLs to `lang=fa` and redirects `/fa/…`.
- All copy is in `lib/content.ts`, one dictionary per language (`fa`, `en`) with the same
  shape. Server components read it with `getT()` (`lib/i18n-server.ts`, via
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
- **Loading**: every section is its own Suspense boundary, so React hydrates the page in
  short pieces. On a first load, sections below the first screen skip layout until the
  page is ready (`components/render-ahead.tsx`). The particle world and code field start
  after the loader, in idle time; the world morphs on the GPU. The 3D approach scene is
  built in quiet moments soon after load (in steps, shaders compiled one material at a
  time), never mid-scroll.
- **Entrance**: the first screen starts arriving while the loader's last frame is still up,
  with an easing that moves from the first frame, so there is no empty beat in between.
- **Canonical and language links** are absolute. They use `SITE_URL` when set (a custom
  domain, such as `https://example.com`), otherwise Vercel's production URL.

## Contact form email

`app/api/contact/route.ts` emails each enquiry to `support@ravand.dev` through an SMTP
mailbox. Set these in the host's environment settings (on Vercel: Project, Settings,
Environment Variables); never commit them:

| Variable | Example | Notes |
| --- | --- | --- |
| `SMTP_HOST` | `mail.ravand.dev` | cPanel: Email Accounts, Connect Devices |
| `SMTP_PORT` | `465` | 465 (SSL, default) or 587 (STARTTLS) |
| `SMTP_USER` | `no-reply@ravand.dev` | the mailbox that sends |
| `SMTP_PASS` | (secret) | that mailbox's password |
| `CONTACT_TO` | `support@ravand.dev` | optional; where enquiries go |
| `CONTACT_FROM` | `no-reply@ravand.dev` | optional; defaults to `SMTP_USER` |

The visitor's email (if they gave one) is the reply-to address. A hidden honeypot field
drops bot submissions. Without `SMTP_HOST`, production answers 503 and the form shows
"not sent", so no enquiry is silently lost.

## Structure

- `app/[lang]/page.tsx`: homepage (hero, stats, brands, sample projects, approach, contact)
- `app/[lang]/about`, `app/[lang]/projects`, `app/[lang]/contact`: the other pages
- `app/api/contact/route.ts`: receives the contact form and emails it (see Contact form email)
- `components/world/`: the particle world behind every page
- `components/circuit-field.tsx`: dot-matrix "code" field with tracking boxes in the hero
- `components/preloader.tsx`, `components/page-transition.tsx`, `components/smooth-scroll.tsx`: load, page-change and scroll motion
- `components/reveal.tsx`, `components/fluid.tsx`, `components/scroll-panel.tsx`: text reveals, fluid cards, expanding section panels
- `components/sections/approach.tsx`, `components/approach-scene.ts`: the 3D approach story
- `app/globals.css`: design tokens (both themes), liquid glass, type scale and motion classes
- `lib/content.ts`: all copy in Persian and English, placeholder figures, brands and projects

## Placeholders to replace before launch

- Agency name and logo ("پیوند" is a stand-in)
- Statistics, client brands and projects in `lib/content.ts` (in both languages)
- Project thumbnails (CSS mock-ups in `components/project-mock.tsx`)
- Contact email, phone and address
