# Sample Portfolio Website

Persian (RTL) portfolio site for a web design and development agency, built with Next.js 16, React 19 and Tailwind CSS 4.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Design and motion

The look and motion follow the principles of lusion.co, adapted to a Persian right-to-left site:
off-white page with white surfaces, black type and one blue accent (#074098); fluid display type;
a first-visit preloader with a rolling counter; slanted wipes between pages; line-mask heading
reveals and tilt-rise cards on scroll; Lenis inertia scrolling; text that rolls on hover; a pill
header with a stacked-card menu; a dark section that grows to full screen; a "next page" band
under every page. Each section sits on a panel that expands as it scrolls in and tucks back
as it leaves, and reveals play in both directions. Everything respects `prefers-reduced-motion`,
and content stays visible without JavaScript.

The 04 Approach section is a pinned, scroll-scrubbed Three.js scene
(`components/approach-scene.ts`) telling the three project steps: submission, first-draft
approval and final build. All 3D objects are generated in code, and Three.js only loads when
the section is near. Without WebGL, or with reduced motion, it shows three step cards.

## Structure

- `app/page.tsx`: homepage (hero, stats, brands, sample projects, contact, footer)
- `app/about`, `app/projects`, `app/contact`: first versions of the other pages
- `app/api/contact/route.ts`: receives the contact form (validates and logs; not yet connected to email)
- `components/hero-globe.tsx`: dotted canvas globe with connection arcs (drag to turn)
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
