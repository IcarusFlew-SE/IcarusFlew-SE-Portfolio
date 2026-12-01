// GitHub Pages project site: everything is served under /<repo name>/. Set to "" if the site moves to a domain root.
export const BASE_PATH = "/IcarusFlew-SE-Portfolio";

// Prefix a root-relative public path ("/art/x.webp"); leaves "#hash", relative and absolute URLs alone.
export const withBase = (path: string) =>
  path.startsWith("/") && !path.startsWith("//") ? BASE_PATH + path : path;
