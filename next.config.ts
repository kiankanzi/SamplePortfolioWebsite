import type { NextConfig } from "next";

/*
  The site is exported as static files (out/) and served by Apache on cPanel hosting.
  - Language routing (Persian at /, English at /en) lives in public/.htaccess.
  - The contact form posts to public/api/contact.php (PHP + MySQL + mail).
  Cache Components and Partial Prefetching are not supported with static exports.
*/
const nextConfig: NextConfig = {
  output: "export",
  // Every page is a folder with an index.html, which Apache serves without extra rules.
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
