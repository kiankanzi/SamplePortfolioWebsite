/*
  Photographs the tourbillon on the Complications page, for the still that stands there until a
  visitor starts it. Taken from the scene itself, in its first moment, so the live version fades
  in exactly on top.

    npm run dev, then: node scripts/render-tourbillon.mjs [--base=http://localhost:3000]

  Needs Playwright with Chromium. Output: public/editorial/tourbillon.webp (transparent).
*/
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv.find((a) => a.startsWith("--base="))?.slice(7) || "http://localhost:3000";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/editorial/tourbillon.webp");

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
// Keep the finished frame readable after it has been shown.
await page.addInitScript(() => {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, options) {
    return get.call(this, type, /webgl/.test(type) ? { ...options, preserveDrawingBuffer: true } : options);
  };
});
await page.goto(`${base}/complications#tourbillon`, { waitUntil: "load", timeout: 120000 });
await page.locator("#tourbillon").getByRole("button", { name: "Slow motion" }).click({ timeout: 60000 });
const canvas = page.locator("#tourbillon canvas");
await canvas.waitFor({ timeout: 60000 });
await page.waitForTimeout(4000);
const png = Buffer.from((await canvas.evaluate((c) => c.toDataURL("image/png"))).split(",")[1], "base64");
const { width, height } = await sharp(png).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toFile(out);
console.log(`${out} ${width}x${height}`);
await browser.close();
