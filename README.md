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

## Structure

- `app/page.tsx`: homepage (hero, stats, brands, sample projects, contact, footer)
- `app/about`, `app/projects`, `app/contact`: first versions of the other pages
- `app/api/contact/route.ts`: receives the contact form (validates and logs; not yet connected to email)
- `components/circuit-field.tsx`: dot-matrix "code" field with tracking boxes in the hero stage
- `components/preloader.tsx`, `components/page-transition.tsx`, `components/smooth-scroll.tsx`: load, page-change and scroll motion
- `components/reveal.tsx`: scroll reveals that come and go (fade-up, tilt-rise, masked lines)
- `components/scroll-panel.tsx`, `components/parallax.tsx`: expanding section panels and image parallax
- `components/sections/approach.tsx`, `components/approach-scene.ts`: the 3D approach story
- `app/globals.css`: design tokens, type scale and motion classes
- `lib/content.ts`: all placeholder copy, figures, brands and projects in one place

## Placeholders to replace before launch

- Agency name and logo ("پیوند" is a stand-in)
- Statistics, client brands and projects in `lib/content.ts`
- Project thumbnails (CSS mock-ups in `components/project-mock.tsx`)
- Contact email, phone and address
- Contact form delivery (connect an email or CRM service in `app/api/contact/route.ts`)
