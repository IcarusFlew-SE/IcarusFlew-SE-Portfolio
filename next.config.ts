import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // static site for GitHub Pages
  images: { unoptimized: true }, // no image server on static hosting
  trailingSlash: true,
  // No basePath: <username>.github.io is served from the domain root.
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
