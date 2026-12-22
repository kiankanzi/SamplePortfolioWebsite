import { notFound } from "next/navigation";
import { StudioClient } from "./studio-client";

/*
  Render studio: a bare page that draws one watch at a fixed time and angle, used by
  scripts/render-products.js to produce the catalogue images. Disabled in production unless
  RENDER_STUDIO=1 is set for the build and the server (the page is prerendered).
*/
export const metadata = { title: "Render studio", robots: { index: false, follow: false } };

export default function StudioPage() {
  if (process.env.NODE_ENV === "production" && process.env.RENDER_STUDIO !== "1") notFound();
  return <StudioClient />;
}
