/*
  Seeds the catalogue and the demo data. Safe to run more than once: catalogue rows are
  upserted by slug, demo customers and demo orders are replaced.

    npm run db:seed

  With --if-empty (used by the Vercel build) the catalogue and demo data are seeded only
  when the database has no brands yet, so later deploys never overwrite edits made in the
  admin. Settings and the administrator step still run.

  The first administrator comes from ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME. An existing
  account keeps its password unless ADMIN_RESET_PASSWORD=1 is set for this run.
*/
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { brands } from "./data/brands.js";
import { categories } from "./data/categories.js";
import { products } from "./data/products.js";
import { articles } from "./data/articles.js";
import { normalizeAppearance } from "../features/watch3d/appearance.js";
import { hashPassword } from "../lib/auth/scrypt.js";
import { DEFAULT_SETTINGS } from "../lib/settings-defaults.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const GALLERY = [
  ["hero", "three-quarter view"],
  ["front", "dial, straight on"],
  ["side", "profile, crown side"],
  ["back", "case back"],
];

// Small deterministic PRNG, so demo orders look the same on every machine.
function prng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function seedBrands() {
  for (const b of brands) {
    const data = {
      name: b.name,
      country: b.country,
      city: b.city ?? null,
      founded: b.founded,
      tagline: b.tagline,
      description: b.description,
      story: b.story,
      accentColor: b.accentColor ?? null,
      featured: Boolean(b.featured),
      sortOrder: b.sortOrder ?? 0,
    };
    await db.brand.upsert({ where: { slug: b.slug }, update: data, create: { slug: b.slug, ...data } });
  }
  console.log(`brands      ${brands.length}`);
}

async function seedCategories() {
  for (const c of categories) {
    const data = { name: c.name, description: c.description, featured: Boolean(c.featured), sortOrder: c.sortOrder ?? 0 };
    await db.category.upsert({ where: { slug: c.slug }, update: data, create: { slug: c.slug, ...data } });
  }
  console.log(`categories  ${categories.length}`);
}

async function seedProducts() {
  const brandIds = Object.fromEntries((await db.brand.findMany({ select: { id: true, slug: true } })).map((b) => [b.slug, b.id]));
  const categoryIds = Object.fromEntries((await db.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));
  for (const p of products) {
    const brandId = brandIds[p.brand];
    if (!brandId) throw new Error(`Unknown brand "${p.brand}" on ${p.slug}`);
    const brandName = brands.find((b) => b.slug === p.brand).name;
    const data = {
      name: p.name,
      sku: p.sku,
      reference: p.reference,
      brandId,
      tagline: p.tagline,
      description: p.description,
      priceCents: p.priceCents,
      currency: "USD",
      stock: p.stock,
      availability: p.availability,
      status: "PUBLISHED",
      movementType: p.movementType,
      calibre: p.calibre,
      caseMaterial: p.caseMaterial,
      caseDiameterMm: p.caseDiameterMm,
      caseThicknessMm: p.caseThicknessMm,
      dialColor: p.dialColor,
      strapMaterial: p.strapMaterial,
      waterResistanceM: p.waterResistanceM,
      powerReserveHours: p.powerReserveHours ?? null,
      frequencyVph: p.frequencyVph ?? null,
      jewels: p.jewels ?? null,
      crystal: p.crystal,
      functions: p.functions,
      releaseYear: p.releaseYear,
      featured: Boolean(p.featured),
      soldCount: p.soldCount ?? 0,
      isDemo: true,
      mainImage: `/products/${p.slug}/hero.webp`,
      appearance: normalizeAppearance(p.appearance),
      categories: { set: [] },
    };
    const saved = await db.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: { slug: p.slug, ...data, categories: undefined },
    });
    await db.product.update({
      where: { id: saved.id },
      data: { categories: { set: (p.categories ?? []).map((slug) => ({ id: categoryIds[slug] })).filter((x) => x.id) } },
    });
    await db.productImage.deleteMany({ where: { productId: saved.id, url: { startsWith: `/products/${p.slug}/` } } });
    await db.productImage.createMany({
      data: GALLERY.map(([angle, label], i) => ({
        productId: saved.id,
        url: `/products/${p.slug}/${angle}.webp`,
        alt: `${brandName} ${p.name}, ${label}`,
        sortOrder: i,
      })),
    });
  }
  console.log(`products    ${products.length}`);
}

async function seedArticles() {
  for (const a of articles) {
    const data = {
      title: a.title,
      category: a.category,
      excerpt: a.excerpt,
      body: a.body,
      author: a.author,
      readingMinutes: a.readingMinutes,
      coverImage: `/editorial/${a.slug}.webp`,
      status: "PUBLISHED",
      publishedAt: new Date(a.publishedAt),
    };
    await db.article.upsert({ where: { slug: a.slug }, update: data, create: { slug: a.slug, ...data } });
  }
  console.log(`articles    ${articles.length}`);
}

async function seedSettings() {
  const existing = await db.setting.findUnique({ where: { key: "site" } });
  if (!existing) await db.setting.create({ data: { key: "site", value: DEFAULT_SETTINGS } });
  console.log(`settings    ${existing ? "kept" : "created"}`);
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("admin       skipped: set ADMIN_EMAIL and ADMIN_PASSWORD to create the first administrator");
    return;
  }
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  const name = process.env.ADMIN_NAME?.trim() || "Administrator";
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    const data = { role: "ADMIN", status: "ACTIVE" };
    if (process.env.ADMIN_RESET_PASSWORD === "1") data.passwordHash = await hashPassword(password);
    await db.user.update({ where: { id: existing.id }, data });
    console.log(`admin       kept ${email}${data.passwordHash ? " (password reset)" : ""}`);
    return;
  }
  await db.user.create({ data: { email, name, role: "ADMIN", passwordHash: await hashPassword(password) } });
  console.log(`admin       created ${email}`);
}

const DEMO_CUSTOMERS = [
  ["Claire Martin", "Lyon", "France", "69002", "12 Rue de la République"],
  ["Jonas Weber", "Zürich", "Switzerland", "8001", "Bahnhofstrasse 40"],
  ["Amelia Hart", "London", "United Kingdom", "W1K 4QN", "18 Mount Street"],
  ["Kenji Morita", "Tokyo", "Japan", "104-0061", "4-6 Ginza, Chuo-ku"],
  ["Sofia Rinaldi", "Milan", "Italy", "20121", "Via Montenapoleone 9"],
  ["Daniel Okafor", "New York", "United States", "10022", "725 Fifth Avenue"],
  ["Lena Fischer", "Munich", "Germany", "80539", "Maximilianstraße 21"],
  ["Omar Haddad", "Dubai", "United Arab Emirates", "00000", "Building 3, Gate Village, DIFC"],
];

// Demo customers cannot sign in: their password hash is of random bytes nobody knows.
async function seedDemoCustomersAndOrders() {
  await db.order.deleteMany({ where: { isDemo: true } });
  await db.user.deleteMany({ where: { isDemo: true } });

  const users = [];
  for (const [name, city, country, postcode, line1] of DEMO_CUSTOMERS) {
    const email = `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`;
    const user = await db.user.create({
      data: { email, name, isDemo: true, passwordHash: await hashPassword(randomBytes(24).toString("base64url")) },
    });
    users.push({ user, address: { name, line1, line2: "", city, postcode, country, phone: "" } });
  }

  const catalogue = await db.product.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true, name: true, sku: true, priceCents: true, mainImage: true, brand: { select: { name: true } } },
    orderBy: { slug: "asc" },
  });
  const rand = prng(1905);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  // Status by age: recent orders are still in progress, older ones are mostly delivered.
  const statusFor = (days) => {
    if (days < 2) return pick(["PENDING_PAYMENT", "PENDING_PAYMENT", "PAID"]);
    if (days < 7) return pick(["PAID", "PROCESSING", "PROCESSING", "SHIPPED"]);
    if (days < 20) return pick(["SHIPPED", "DELIVERED", "DELIVERED", "CANCELLED"]);
    return pick(["DELIVERED", "DELIVERED", "DELIVERED", "REFUNDED", "CANCELLED"]);
  };
  const paymentFor = { PENDING_PAYMENT: "UNPAID", PAID: "PAID", PROCESSING: "PAID", SHIPPED: "PAID", DELIVERED: "PAID", CANCELLED: "UNPAID", REFUNDED: "REFUNDED" };
  const trail = ["PENDING_PAYMENT", "PAID", "PROCESSING", "SHIPPED", "DELIVERED"];

  const now = Date.now();
  const count = 34;
  for (let i = 0; i < count; i++) {
    const days = Math.floor((rand() ** 1.6) * 88);
    const createdAt = new Date(now - days * 86400000 - Math.floor(rand() * 86400000));
    const { user, address } = pick(users);
    const lines = rand() < 0.18 ? [pick(catalogue), pick(catalogue)] : [pick(catalogue)];
    const unique = [...new Map(lines.map((p) => [p.id, p])).values()];
    const subtotal = unique.reduce((sum, p) => sum + p.priceCents, 0);
    const status = statusFor(days);
    const steps = status === "CANCELLED" ? ["PENDING_PAYMENT", "CANCELLED"] : status === "REFUNDED" ? [...trail.slice(0, 4), "REFUNDED"] : trail.slice(0, trail.indexOf(status) + 1);
    await db.order.create({
      data: {
        number: `ECH-D${String(1001 + i)}`,
        userId: user.id,
        email: user.email,
        status,
        paymentStatus: paymentFor[status],
        paymentProvider: "manual",
        subtotalCents: subtotal,
        shippingCents: 0,
        taxCents: 0,
        totalCents: subtotal,
        shippingAddress: address,
        notes: "Demonstration order created by the seed script.",
        isDemo: true,
        createdAt,
        items: {
          create: unique.map((p) => ({
            productId: p.id,
            productName: p.name,
            brandName: p.brand.name,
            sku: p.sku,
            imageUrl: p.mainImage ?? "",
            unitPriceCents: p.priceCents,
            quantity: 1,
          })),
        },
        events: {
          create: steps.map((s, k) => ({
            status: s,
            message: k === 0 ? "Order placed" : `Status changed to ${s.replace(/_/g, " ").toLowerCase()}`,
            actor: k === 0 ? "customer" : "atelier",
            createdAt: new Date(createdAt.getTime() + k * 36e5 * (6 + k * 10)),
          })),
        },
      },
    });
  }
  console.log(`demo        ${users.length} customers, ${count} orders`);
}

async function main() {
  const ifEmpty = process.argv.includes("--if-empty");
  const seeded = ifEmpty && (await db.brand.count()) > 0;
  if (seeded) console.log("catalogue   already seeded, kept as is (--if-empty)");
  else {
    await seedBrands();
    await seedCategories();
    await seedProducts();
    await seedArticles();
  }
  await seedSettings();
  await seedAdmin();
  if (!seeded) await seedDemoCustomersAndOrders();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
