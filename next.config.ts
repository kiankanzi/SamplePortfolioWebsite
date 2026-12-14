import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  /*
    Languages: Persian (default) keeps the plain URLs and is served from app/[lang] with
    lang=fa; English lives under /en. /fa/… addresses redirect to the plain ones.
  */
  async redirects() {
    return [
      { source: "/fa", destination: "/", permanent: false },
      { source: "/fa/:path*", destination: "/:path*", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/", destination: "/fa" },
      { source: "/:path((?!en(?:/|$)|fa(?:/|$)|api/|_next/).*)", destination: "/fa/:path" },
    ];
  },
};

export default nextConfig;
