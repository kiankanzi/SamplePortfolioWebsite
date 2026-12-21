// Field definitions for the declarative atelier editors.

export const BRAND_FIELDS = [
  { name: "name", label: "Name", required: true, max: 80, hint: "Shown as plain text: no logos of third-party marks." },
  { name: "slug", label: "URL slug", required: true, max: 120, hint: "Used in /brands/<slug>." },
  { name: "country", label: "Country", required: true, max: 80 },
  { name: "city", label: "City", max: 80 },
  { name: "founded", label: "Founded", type: "number", required: true, min: 1700, step: 1 },
  { name: "sortOrder", label: "Order", type: "number", required: true, min: 0, step: 1, hint: "Lower numbers come first." },
  { name: "tagline", label: "Tagline", required: true, max: 200, span: "full" },
  { name: "description", label: "Description", type: "textarea", required: true, max: 2000, rows: 4 },
  { name: "story", label: "Story", type: "textarea", required: true, max: 8000, rows: 10, hint: "Paragraphs separated by a blank line." },
  { name: "accentColor", label: "Accent colour", type: "color" },
  { name: "logoUrl", label: "Image", type: "image", hint: "Optional. Use your own photography only." },
  { name: "featured", label: "Featured maison", type: "checkbox", hint: "Listed first in menus." },
];

export const CATEGORY_FIELDS = [
  { name: "name", label: "Name", required: true, max: 80 },
  { name: "slug", label: "URL slug", required: true, max: 120, hint: "Used in /collections/<slug>." },
  { name: "description", label: "Description", type: "textarea", required: true, max: 1000, rows: 4 },
  { name: "sortOrder", label: "Order", type: "number", required: true, min: 0, step: 1 },
  { name: "imageUrl", label: "Image", type: "image", hint: "Optional. Collections fall back to their best-selling watch." },
  { name: "featured", label: "Featured collection", type: "checkbox" },
];
