import { describe } from "./design";

/*
  Pictures of a design, taken from the live scene. The canvas keeps no drawing buffer, so the
  scene is drawn once more and copied in the same task.
*/
function photograph({ gl, scene, camera }, pixels) {
  const canvas = gl.domElement;
  const before = gl.getPixelRatio();
  const ratio = Math.min(4, pixels / Math.min(canvas.clientWidth, canvas.clientHeight));
  gl.setPixelRatio(Math.max(before, ratio));
  gl.render(scene, camera);
  const side = Math.min(canvas.width, canvas.height);
  const out = document.createElement("canvas");
  out.width = out.height = pixels;
  out.getContext("2d").drawImage(canvas, (canvas.width - side) / 2, (canvas.height - side) / 2, side, side, 0, 0, pixels, pixels);
  gl.setPixelRatio(before);
  gl.render(scene, camera);
  return out;
}

export function thumbnail(stage) {
  const c = document.createElement("canvas");
  c.width = c.height = 200;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f3eee5";
  ctx.fillRect(0, 0, 200, 200);
  ctx.drawImage(photograph(stage, 200), 0, 0);
  return c.toDataURL("image/webp", 0.8);
}

// A card to keep: the watch, its name and its specification.
export async function card(stage, design, name) {
  const W = 1200;
  const H = 1600;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  const fonts = getComputedStyle(document.documentElement);
  const display = fonts.getPropertyValue("--font-display") || "serif";
  const sans = fonts.getPropertyValue("--font-sans") || "sans-serif";
  ctx.fillStyle = "#fbf8f3";
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(photograph(stage, 1140), 30, 20);
  // The strap runs out of the frame; let it fade into the paper instead of being cut.
  const fade = ctx.createLinearGradient(0, 880, 0, 1160);
  fade.addColorStop(0, "rgb(251 248 243 / 0)");
  fade.addColorStop(1, "#fbf8f3");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 880, W, 300);
  ctx.fillStyle = "#25211c";
  ctx.font = `300 84px ${display}`;
  ctx.fillText(name, 80, 1240, W - 160);
  const rows = describe(design);
  rows.forEach(([k, v], i) => {
    const x = i % 2 ? 620 : 80;
    const y = 1310 + Math.floor(i / 2) * 66;
    ctx.fillStyle = "#6f6657";
    ctx.font = `400 20px ${sans}`;
    ctx.fillText(k, x, y);
    ctx.fillStyle = "#5a5248";
    ctx.font = `400 24px ${sans}`;
    ctx.fillText(v, x, y + 30, 500);
  });
  ctx.fillStyle = "#85662b";
  ctx.font = `500 24px ${display}`;
  ctx.letterSpacing = "8px";
  ctx.fillText("ÉCHAPPEMENT", 80, H - 50);
  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("No picture"))), "image/png"));
}
