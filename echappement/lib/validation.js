import { z } from "zod";
import { PART_KEYS } from "@/features/watch3d/parts";

/*
  Request schemas. The server always validates with these; forms add HTML constraints on top
  for instant feedback, never instead.
*/
const trimmed = (max) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const required = (max, label = "This field") => trimmed(max).min(1, `${label} is required.`);
const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Use at least two characters.")
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");
const id = z.string().min(10).max(40);
const email = z.string().trim().toLowerCase().max(254).email("Enter a valid email address.");
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour such as #1a1a1a.");
const optionalText = (max) => trimmed(max).optional().transform((v) => (v ? v : null));
const intIn = (min, max, label) => z.coerce.number().int(`${label} must be a whole number.`).min(min).max(max);
const optionalInt = (min, max) =>
  z.preprocess((v) => (v === "" || v === null || v === undefined ? null : v), z.coerce.number().int().min(min).max(max).nullable());
const localPath = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^\/(products|media|editorial)\/[A-Za-z0-9/_.-]+$/.test(v), "Use an uploaded image or a path under /products, /media or /editorial.");

export const password = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(200, "Keep the password under 200 characters.")
  .refine((v) => /[A-Za-z]/.test(v) && /[0-9\W_]/.test(v), "Mix letters with numbers or symbols.");

export const registerSchema = z.object({
  name: required(120, "Your name"),
  email,
  password,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password.").max(200),
});

export const profileSchema = z.object({
  name: required(120, "Your name"),
  phone: optionalText(40),
});

export const passwordChangeSchema = z.object({
  current: z.string().min(1, "Enter your current password.").max(200),
  next: password,
});

export const cartAddSchema = z.object({ productId: id, quantity: intIn(1, 3, "Quantity").default(1) });
export const cartSetSchema = z.object({ productId: id, quantity: intIn(0, 3, "Quantity") });
export const wishlistSchema = z.object({ productId: id });
export const newsletterSchema = z.object({ email });

export const contactSchema = z.object({
  name: required(120, "Your name"),
  email,
  subject: required(160, "A subject"),
  message: required(4000, "A message").refine((v) => v.length >= 10, "Tell us a little more (10 characters or more)."),
});

export const addressSchema = z.object({
  name: required(120, "The recipient's name"),
  line1: required(160, "The street address"),
  line2: optionalText(160),
  city: required(100, "The city"),
  postcode: required(20, "The postcode"),
  country: required(80, "The country"),
  phone: required(40, "A phone number"),
});

export const checkoutSchema = z.object({
  address: addressSchema,
  notes: optionalText(1000),
  acceptTerms: z.literal(true, { message: "Please confirm you have read the terms of this demonstration store." }),
});

/* ------------------------------------------------------------------ admin */

const appearanceSchema = z
  .object({
    shape: z.string(),
    case: z.string(),
    bezel: z.string(),
    bezelColor: hex.optional(),
    bezelColor2: hex.nullable().optional(),
    dial: hex,
    dialFinish: z.string(),
    indices: z.string(),
    hands: z.string(),
    handColor: hex.optional(),
    accent: hex.optional(),
    subdials: z.coerce.number().int().optional(),
    date: z.boolean().optional(),
    strap: z.string(),
    strapColor: hex.optional(),
    crownGuards: z.boolean().optional(),
  })
  .passthrough();

export const productSchema = z.object({
  name: required(160, "A name"),
  slug,
  sku: required(40, "A SKU").regex(/^[A-Z0-9-]+$/, "Use capitals, numbers and hyphens."),
  reference: required(60, "A reference"),
  brandId: id,
  categoryIds: z.array(id).max(8).default([]),
  tagline: required(200, "A tagline"),
  description: required(6000, "A description"),
  priceCents: intIn(0, 1_000_000_000, "Price"),
  stock: intIn(0, 100_000, "Stock"),
  availability: z.enum(["IN_STOCK", "LOW_STOCK", "ON_REQUEST", "SOLD_OUT"]),
  status: z.enum(["PUBLISHED", "DRAFT", "ARCHIVED"]),
  movementType: z.enum(["AUTOMATIC", "MANUAL", "QUARTZ", "SPRING_DRIVE"]),
  calibre: required(80, "A calibre"),
  caseMaterial: required(80, "A case material"),
  caseDiameterMm: z.coerce.number().min(20).max(60),
  caseThicknessMm: z.coerce.number().min(2).max(30),
  dialColor: required(80, "A dial colour"),
  strapMaterial: required(80, "A strap or bracelet"),
  waterResistanceM: intIn(0, 12000, "Water resistance"),
  powerReserveHours: optionalInt(0, 2000),
  frequencyVph: optionalInt(0, 100000),
  jewels: optionalInt(0, 200),
  crystal: required(80, "A crystal"),
  functions: z.array(trimmed(60).min(1)).max(20).default([]),
  releaseYear: intIn(1800, 2100, "Release year"),
  featured: z.boolean().default(false),
  isDemo: z.boolean().default(false),
  mainImage: localPath.optional().transform((v) => v || null),
  gallery: z
    .array(z.object({ url: localPath.refine((v) => v !== "", "Choose an image."), alt: required(200, "Alt text") }))
    .max(12)
    .default([]),
  appearance: appearanceSchema,
  model3dId: z.preprocess((v) => (v === "" ? null : v), id.nullable().optional()),
});

export const brandSchema = z.object({
  name: required(80, "A name"),
  slug,
  country: required(80, "A country"),
  city: optionalText(80),
  founded: intIn(1700, 2100, "Founding year"),
  tagline: required(200, "A tagline"),
  description: required(2000, "A description"),
  story: required(8000, "A story"),
  accentColor: z.preprocess((v) => (v === "" ? null : v), hex.nullable().optional()),
  logoUrl: localPath.optional().transform((v) => v || null),
  featured: z.boolean().default(false),
  sortOrder: intIn(0, 9999, "Order").default(0),
});

export const categorySchema = z.object({
  name: required(80, "A name"),
  slug,
  description: required(1000, "A description"),
  imageUrl: localPath.optional().transform((v) => v || null),
  featured: z.boolean().default(false),
  sortOrder: intIn(0, 9999, "Order").default(0),
});

export const ORDER_STATUSES = ["PENDING_PAYMENT", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
export const PAYMENT_STATUSES = ["UNPAID", "AUTHORIZED", "PAID", "FAILED", "REFUNDED"];

export const orderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  paymentReference: optionalText(120),
  note: optionalText(1000),
});

export const userUpdateSchema = z.object({
  role: z.enum(["CUSTOMER", "STAFF", "ADMIN"]).optional(),
  status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
});

export const settingsSchema = z.object({
  siteName: required(80, "A site name"),
  tagline: required(160, "A tagline"),
  featuredWatchSlug: z.string().trim().regex(/^[a-z0-9-]{1,160}$/, "Choose a watch"),
  announcement: trimmed(240),
  showAnnouncement: z.boolean(),
  contactEmail: email,
  contactPhone: trimmed(40),
  address: trimmed(400),
  hours: trimmed(160),
  instagram: z.union([z.literal(""), z.string().trim().url().max(300)]),
  youtube: z.union([z.literal(""), z.string().trim().url().max(300)]),
  linkedin: z.union([z.literal(""), z.string().trim().url().max(300)]),
  currency: z.enum(["USD"]),
  shippingFlatCents: intIn(0, 10_000_000, "Shipping"),
  freeShippingThresholdCents: intIn(0, 1_000_000_000, "Free shipping threshold"),
  taxRatePercent: z.coerce.number().min(0).max(40),
  orderNote: trimmed(600),
});

export const MEDIA_TYPES = {
  "image/jpeg": { kind: "IMAGE", ext: "jpg", max: 15 * 1024 * 1024 },
  "image/png": { kind: "IMAGE", ext: "png", max: 15 * 1024 * 1024 },
  "image/webp": { kind: "IMAGE", ext: "webp", max: 15 * 1024 * 1024 },
  "image/avif": { kind: "IMAGE", ext: "avif", max: 15 * 1024 * 1024 },
  "model/gltf-binary": { kind: "MODEL", ext: "glb", max: 60 * 1024 * 1024 },
  "model/gltf+json": { kind: "MODEL", ext: "gltf", max: 20 * 1024 * 1024 },
};

export const mediaInitSchema = z.object({
  filename: required(200, "A file name"),
  type: z.enum(Object.keys(MEDIA_TYPES)),
  size: z.coerce.number().int().min(1),
  alt: optionalText(200),
});

// partialRecord: in Zod 4 a record keyed by an enum must otherwise contain every key.
const partMapSchema = z.partialRecord(z.enum(PART_KEYS), z.string().trim().max(120)).default({});

export const modelSchema = z.object({
  name: required(120, "A name"),
  mediaId: id,
  partMap: partMapSchema,
  scale: z.coerce.number().min(0.1).max(10).default(1),
  notes: optionalText(1000),
  productIds: z.array(id).max(200).default([]),
});

export const modelUpdateSchema = modelSchema.omit({ mediaId: true }).partial();
