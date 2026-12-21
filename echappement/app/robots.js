const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/account", "/checkout", "/cart", "/wishlist", "/login", "/register", "/studio"] }],
    sitemap: `${site}/sitemap.xml`,
  };
}
