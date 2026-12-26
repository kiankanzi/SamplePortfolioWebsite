/*
  Step 1 of the photographs: saves the site's own 3D watches as GLB files for Blender.

    RENDER_STUDIO=1 npx next dev -p 3100
    node scripts/photography/export-watches.mjs --out=/tmp/watches --base=http://localhost:3100
    node scripts/photography/export-watches.mjs --out=/tmp/watches --only=<slug> --explode=1

  Then see scripts/photography/README.md for the pictures themselves.
*/
import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { products } from "../../prisma/data/products.js";

const { chromium } = createRequire(import.meta.url)("playwright");
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
const base = args.base ?? "http://localhost:3100";
const explode = Number(args.explode ?? 0);
const only = args.only ? String(args.only).split(",") : null;
const CAPTIONS = { AUTOMATIC: "Automatic", MANUAL: "Hand-wound", QUARTZ: "Quartz", SPRING_DRIVE: "Spring Drive" };

await fs.mkdir(args.out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const p of products.filter((x) => !only || only.includes(x.slug))) {
  const page = await browser.newPage({ viewport: { width: 200, height: 200 } });
  const query = new URLSearchParams({
    a: JSON.stringify(p.appearance),
    size: p.caseDiameterMm,
    caption: p.appearance.caption ?? CAPTIONS[p.movementType] ?? "",
    angle: "front",
    q: "low",
    dial: args.dial ?? 4096,
    explode,
    closed: explode ? 0 : 1,
  });
  await page.goto(`${base}/studio?${query}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("body[data-ready='1']", { timeout: 90_000 });
  const file = path.join(args.out, `${p.slug}${explode ? `@${explode}` : ""}.glb`);
  await fs.writeFile(file, Buffer.from(await page.evaluate(() => window.__export()), "base64"));
  console.log("saved", path.basename(file), Math.round((await fs.stat(file)).size / 1024), "KB");
  await page.close();
}
await browser.close();
