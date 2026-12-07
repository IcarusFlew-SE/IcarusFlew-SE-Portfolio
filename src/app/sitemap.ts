import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/basePath";
import { getProjects } from "@/lib/content";

export const dynamic = "force-static"; // required by output: "export"

// Built once at export time (out/sitemap.xml). Submit it in Search Console: a robots.txt under
// the project path would be ignored by crawlers, so there is none.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    ...getProjects().map((p) => ({ url: `${SITE_URL}work/${p.slug}/` })),
  ];
}
