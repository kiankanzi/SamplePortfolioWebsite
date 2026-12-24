/*
  Renders the catalogue images from the procedural 3D watch, through the /studio page.

    1. Start the app:   npm run dev            (or RENDER_STUDIO=1 for both npm run build and npm start)
    2. Render:          node scripts/render-products.mjs [options]

  Options
    --base=http://localhost:3000   where the app is running
    --only=slug,slug               render just these products (and editorial pictures of them)
    --angles=hero,front,side,back  which views (default: all four; "none" for editorial only)
    --force                        overwrite images that already exist
    --editorial                    also render journal covers and the anatomy and hero posters
    --designs                      render the starting points of the design tool
    --concurrency=2                browser pages working in parallel

  Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium).
  Output: public/products/<slug>/<angle>.webp (transparent background), public/editorial/*.webp
*/
import { createRequire } from "node:module";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { products } from "../prisma/data/products.js";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);
const BASE = args.base || "http://localhost:3000";
// --angles=none renders no product views (useful with --editorial).
const ANGLES = args.angles === "none" ? [] : (args.angles || "hero,front,side,back").split(",");
const ONLY = args.only ? new Set(String(args.only).split(",")) : null;
const CONCURRENCY = Number(args.concurrency || 2);

const CAPTIONS = { AUTOMATIC: "Automatic", MANUAL: "Hand-wound", QUARTZ: "Quartz", SPRING_DRIVE: "Spring Drive" };

const exists = (p) => fs.access(p).then(() => true, () => false);

function studioUrl({ appearance, size, caption, angle }) {
  const q = new URLSearchParams({ a: JSON.stringify(appearance), size: String(size), caption, angle });
  return `${BASE}/studio?${q}`;
}

async function shoot(page, job) {
  const errors = [];
  const onError = (e) => errors.push(e.message);
  page.on("pageerror", onError);
  if (page.url() === "about:blank") {
    await page.goto(studioUrl({ ...job, angle: job.shots[0].angle }), { waitUntil: "load", timeout: 120000 });
    await page.waitForSelector('body[data-ready="1"]', { timeout: 120000 });
  } else {
    await page.evaluate((w) => window.__load(w), { appearance: JSON.stringify(job.appearance), size: job.size, caption: job.caption });
  }
  for (const shot of job.shots) {
    const dataUrl = await page.evaluate((a) => window.__shoot(a), shot.angle);
    const png = Buffer.from(dataUrl.split(",")[1], "base64");
    await fs.mkdir(path.dirname(shot.out), { recursive: true });
    let picture = sharp(png);
    if (shot.square) {
      // Everything in view, centred: cut to what was drawn, then an even margin on a square.
      const { data, info } = await sharp(png).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).png().toBuffer({ resolveWithObject: true });
      if (info.width >= job.viewport.width || info.height >= job.viewport.height) throw new Error(`${job.label} runs out of the frame`);
      const side = Math.round(shot.square * 0.88);
      const pad = Math.round((shot.square - side) / 2);
      picture = sharp(data)
        .resize(side, side, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } });
    }
    await picture.webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(shot.out);
  }
  page.off("pageerror", onError);
  if (errors.length) throw new Error(errors.join("; "));
}

async function main() {
  const jobs = [];
  for (const p of products) {
    if (ONLY && !ONLY.has(p.slug)) continue;
    const shots = [];
    for (const angle of ANGLES) {
      const out = path.join(ROOT, "public/products", p.slug, `${angle}.webp`);
      if (args.force || !(await exists(out))) shots.push({ angle, out });
    }
    if (shots.length) {
      jobs.push({
        label: p.slug,
        viewport: { width: 1000, height: 1250 },
        appearance: p.appearance,
        size: p.caseDiameterMm,
        caption: p.appearance.caption ?? CAPTIONS[p.movementType] ?? "",
        shots,
      });
    }
  }

  if (args.editorial) {
    const { articles } = await import("../prisma/data/articles.js");
    const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
    const wide = (label, product, angle, file, viewport = { width: 1600, height: 1000 }, square = 0) => {
      if (!product || (ONLY && !ONLY.has(product.slug))) return;
      jobs.push({
        label,
        viewport,
        appearance: product.appearance,
        size: product.caseDiameterMm,
        caption: CAPTIONS[product.movementType] ?? "",
        shots: [{ angle, square, out: path.join(ROOT, "public/editorial", file) }],
      });
    };
    for (const a of articles) wide(`article ${a.slug}`, bySlug[a.coverProductSlug], a.coverAngle || "hero", `${a.slug}.webp`);
    const flagship = products.find((p) => p.featured && p.appearance.strap === "oyster") ?? products[0];
    wide("anatomy poster", flagship, "exploded", "anatomy-exploded.webp", { width: 2000, height: 2000 }, 1400);
    wide("hero poster", flagship, "hero", "hero.webp", { width: 1200, height: 1500 });
  }

  if (args.designs) {
    const { STARTS, optionOf, startSrc, toAppearance } = await import("../features/design/design.js");
    for (const { key, design } of STARTS) {
      jobs.push({
        label: `design ${key}`,
        viewport: { width: 800, height: 1000 },
        appearance: toAppearance(design),
        size: optionOf(design, "size").value,
        caption: "",
        shots: [{ angle: "hero", out: path.join(ROOT, "public", startSrc(key)) }],
      });
    }
  }

  console.log(`${jobs.length} jobs, ${jobs.reduce((n, j) => n + j.shots.length, 0)} images`);
  const browser = await chromium.launch({
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  let next = 0;
  let failed = 0;
  const started = Date.now();
  const worker = async () => {
    // One page draws many watches, so shaders compile once. It is replaced now and then to free memory.
    let page = null;
    let view = null;
    let uses = 0;
    while (next < jobs.length) {
      const job = jobs[next++];
      const t = Date.now();
      try {
        if (!page || uses++ > 15 || view !== job.viewport.width) {
          await page?.close();
          page = await browser.newPage({ viewport: job.viewport });
          view = job.viewport.width;
          uses = 0;
        }
        await shoot(page, job);
        console.log(`ok   ${job.label} (${job.shots.length}) ${((Date.now() - t) / 1000).toFixed(1)}s`);
      } catch (err) {
        failed++;
        console.error(`FAIL ${job.label}: ${err.message}`);
        await page?.close().catch(() => {});
        page = null;
      }
    }
    await page?.close();
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  await browser.close();
  console.log(`done in ${((Date.now() - started) / 60000).toFixed(1)} min, ${failed} failed`);
  if (failed) process.exitCode = 1;
}

main();
