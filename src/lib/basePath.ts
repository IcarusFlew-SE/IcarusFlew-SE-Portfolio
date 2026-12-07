// GitHub Pages project site: everything is served under /<repo name>/. Set PROD_BASE_PATH to "" if the
// site moves to a domain root.
const PROD_BASE_PATH = "/IcarusFlew-SE-Portfolio";
// `next dev` serves at the root, so the "Local: http://localhost:3000" link it prints opens the home page
// (it never prints the base path). Build, size, e2e and Lighthouse all use the real path, so base-path
// bugs are still caught before deploy.
export const BASE_PATH =
  process.env.NODE_ENV === "development" ? "" : PROD_BASE_PATH;
// Public origin + base path, with a trailing slash: metadataBase, sitemap.
export const SITE_URL = `https://icarusflew-se.github.io${PROD_BASE_PATH}/`;

// Prefix a root-relative public path ("/art/x.webp"); leaves "#hash", relative and absolute URLs alone.
export const withBase = (path: string) =>
  path.startsWith("/") && !path.startsWith("//") ? BASE_PATH + path : path;
