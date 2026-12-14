# Sample Portfolio Website

Persian (RTL) portfolio site for a web design and development agency, built with Next.js 16, React 19 and Tailwind CSS 4.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Structure

- `app/page.tsx`: homepage (hero, stats, brands, sample projects, contact, footer)
- `app/about`, `app/projects`, `app/contact`: first versions of the other pages
- `app/api/contact/route.ts`: receives the contact form (validates and logs; not yet connected to email)
- `components/hero-globe.tsx`: dotted canvas globe with connection arcs (drag to turn)
- `components/circuit-field.tsx`: dot-matrix "code" field with tracking boxes behind the hero
- `lib/content.ts`: all placeholder copy, figures, brands and projects in one place

## Placeholders to replace before launch

- Agency name and logo ("پیوند" is a stand-in)
- Statistics, client brands and projects in `lib/content.ts`
- Project thumbnails (CSS mock-ups in `components/project-mock.tsx`)
- Contact email, phone and address
- Contact form delivery (connect an email or CRM service in `app/api/contact/route.ts`)
