/*
  Website settings defaults, editable in Admin → Settings. Stored as one JSON row ("site")
  and merged over these values, so adding a new setting never needs a migration.
  Plain module: shared by the app and the seed script.
*/
export const DEFAULT_SETTINGS = {
  siteName: "Échappement",
  tagline: "Haute horlogerie, chosen with care",
  // The watch the homepage is built around: hero, scroll feature and anatomy teaser.
  featuredWatchSlug: "rolex-submariner-date-126610ln",
  announcement: "Demonstration store. Prices are fictional and no payment is taken.",
  showAnnouncement: true,
  contactEmail: "concierge@echappement.example",
  contactPhone: "+41 22 000 00 00",
  address: "Rue du Rhône 1\n1204 Geneva\nSwitzerland",
  hours: "Monday to Saturday, 10:00–19:00 CET",
  // Social profiles are shown in the footer only once they are filled in (Admin → Settings).
  instagram: "",
  youtube: "",
  linkedin: "",
  currency: "USD",
  shippingFlatCents: 0,
  freeShippingThresholdCents: 0,
  taxRatePercent: 0,
  orderNote: "A client advisor will contact you within one business day to arrange payment and insured delivery.",
};
