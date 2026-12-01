import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/basePath";

const nextConfig: NextConfig = {
  output: "export", // static site for GitHub Pages
  images: { unoptimized: true }, // no image server on static hosting
  trailingSlash: true,
  basePath: BASE_PATH, // project site: served under /<repo>/ (src/lib/basePath.ts)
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
