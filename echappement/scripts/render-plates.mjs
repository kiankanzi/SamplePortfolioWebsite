/*
  Renders the plates (close-up page openings) listed in features/watch3d/plates.js.

    1. npm run dev                      (or RENDER_STUDIO=1 for both npm run build and npm start)
    2. node scripts/render-plates.mjs   --base=http://localhost:3000 --only=key,key --samples=48 --force

  Needs Playwright with Chromium, like render-products.mjs.
  Output: public/editorial/plates/<key>.webp, 1600 × 1000, transparent background.
*/
import { createRequire } from "node:module";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { products } from "../prisma/data/products.js";
import { PLATES } from "../features/watch3d/plates.js";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
const BASE = args.base || "http://localhost:3000";
const OUT = args.out || path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/editorial/plates");
const SAMPLES = Number(args.samples || 48);
const SCALE = Number(args.scale || 1);
const CAPTIONS = { AUTOMATIC: "Automatic", MANUAL: "Hand-wound", QUARTZ: "Quartz", SPRING_DRIVE: "Spring Drive" };
const only = args.only ? String(args.only).split(",") : null;

await fs.mkdir(OUT, { recursive: true });
const todo = [];
for (const [key, plate] of Object.entries(PLATES)) {
  const out = path.join(OUT, `${key}.webp`);
  if (only && !only.includes(key)) continue;
  if (!args.force && (await fs.access(out).then(() => true, () => false))) continue;
  const p = products.find((x) => x.slug === plate.watch);
  if (!p) throw new Error(`${key}: no product called ${plate.watch}`);
  todo.push({ key, out, p });
}
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const worker = async () => {
  for (let job; (job = todo.shift()); ) {
    const { key, out, p } = job;
    const t = Date.now();
    const page = await browser.newPage({ viewport: { width: Math.round(1600 * SCALE), height: Math.round(1000 * SCALE) } });
    const q = new URLSearchParams({ a: JSON.stringify(p.appearance), size: p.caseDiameterMm, caption: p.appearance.caption ?? CAPTIONS[p.movementType] ?? "", plate: key });
    try {
      await page.goto(`${BASE}/studio?${q}`, { waitUntil: "load", timeout: 120000 });
      await page.waitForSelector('body[data-ready="1"]', { timeout: 120000 });
      const url = await page.evaluate((n) => window.__plate(n), SAMPLES);
      await sharp(Buffer.from(url.split(",")[1], "base64")).webp({ quality: 80, alphaQuality: 90, effort: 5 }).toFile(out);
      console.log(`ok   ${key} ${((Date.now() - t) / 1000).toFixed(1)}s`);
    } catch (err) {
      process.exitCode = 1;
      console.error(`FAIL ${key}: ${err.message}`);
    }
    await page.close();
  }
};
await Promise.all(Array.from({ length: Number(args.concurrency || 2) }, worker));
await browser.close();
