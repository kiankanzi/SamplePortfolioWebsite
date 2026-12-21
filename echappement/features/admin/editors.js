"use client";

import { ResourceForm } from "./resource-form";
import { BRAND_FIELDS, CATEGORY_FIELDS } from "./forms";

export function BrandEditor({ brand }) {
  return (
    <ResourceForm
      fields={BRAND_FIELDS}
      initial={brand ?? { sortOrder: 100, founded: 1900 }}
      url={brand ? `/api/admin/brands/${brand.id}` : "/api/admin/brands"}
      method={brand ? "PATCH" : "POST"}
      redirect={brand ? undefined : (res) => `/admin/brands/${res.id}`}
      deleteUrl={brand ? `/api/admin/brands/${brand.id}` : undefined}
      deleteNote="Delete this brand? Only possible while it has no products."
    />
  );
}

export function CategoryEditor({ category }) {
  return (
    <ResourceForm
      fields={CATEGORY_FIELDS}
      initial={category ?? { sortOrder: 100 }}
      url={category ? `/api/admin/categories/${category.id}` : "/api/admin/categories"}
      method={category ? "PATCH" : "POST"}
      redirect={category ? undefined : (res) => `/admin/categories/${res.id}`}
      deleteUrl={category ? `/api/admin/categories/${category.id}` : undefined}
      deleteNote="Delete this collection? Its watches stay in the catalogue."
    />
  );
}

export function SettingsEditor({ settings, watches }) {
  return (
    <ResourceForm
      fields={[
        { name: "siteName", label: "Site name", required: true, max: 80 },
        { name: "tagline", label: "Tagline", required: true, max: 160 },
        { name: "featuredWatchSlug", label: "Homepage watch", type: "select", required: true, options: watches, hint: "The watch the hero, scroll feature and anatomy are built around." },
        { name: "currency", label: "Currency", type: "select", required: true, options: [["USD", "US dollar"]] },
        { name: "announcement", label: "Announcement", max: 240, span: "full" },
        { name: "showAnnouncement", label: "Show the announcement bar", type: "checkbox" },
        { name: "contactEmail", label: "Concierge email", type: "email", required: true, max: 254 },
        { name: "contactPhone", label: "Concierge phone", max: 40 },
        { name: "address", label: "Address", type: "textarea", max: 400, rows: 3 },
        { name: "hours", label: "Opening hours", max: 160, span: "full" },
        { name: "instagram", label: "Instagram URL", type: "url", max: 300 },
        { name: "youtube", label: "YouTube URL", type: "url", max: 300 },
        { name: "linkedin", label: "LinkedIn URL", type: "url", max: 300 },
        { name: "shippingFlatCents", label: "Delivery fee (cents)", type: "number", required: true, min: 0, step: 1 },
        { name: "freeShippingThresholdCents", label: "Free delivery from (cents)", type: "number", required: true, min: 0, step: 1, hint: "0 turns the threshold off." },
        { name: "taxRatePercent", label: "Tax rate (%)", type: "number", required: true, min: 0, step: 0.1 },
        { name: "orderNote", label: "Order note", type: "textarea", max: 600, rows: 3, hint: "Shown when an order is placed." },
      ]}
      initial={settings}
      url="/api/admin/settings"
      method="PUT"
    />
  );
}
