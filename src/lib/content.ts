import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { isTimeZone } from "./clock";
import { THUMBNAIL_WIDTHS } from "./images";

// Build-time only: reads markdown from /content. Never import from a client component.
const CONTENT_DIR = path.join(process.cwd(), "content");

export const CASE_STUDY_SECTIONS = [
  "Problem & Constraints",
  "Architecture & Trade-offs",
  "Interactive Proof",
  "Measured Outcome",
] as const;

const text = z.string().trim().min(1);
const yearMonth = z.string().regex(/^\d{4}(-\d{2})?$/, "use YYYY or YYYY-MM");
// http(s) only: blocks javascript: and data: links from ever reaching an href.
const link = z.object({
  label: text,
  href: z.url({ protocol: /^https?$/ }),
});

const profileSchema = z.object({
  name: text,
  handle: text.optional(), // e.g. IcarusFlew: wordmark and emblem
  role: text,
  tagline: text,
  intro: text.optional(), // one or two sentences under the hero headline
  inscription: text.optional(), // words that circle the hero roundel
  story: text.optional(), // why the handle; shown in About
  location: text.optional(),
  // IANA zone for the live local time in the hero, e.g. Asia/Kuala_Lumpur.
  timezone: z.string().refine(isTimeZone, "unknown IANA time zone").optional(),
  availability: text.optional(),
  email: z.email(),
  resume: z
    .string()
    .regex(/^\/(?!\/)/, "a path on this site, e.g. /resume.pdf")
    .optional(),
  links: z.array(link).default([]),
  experience: z
    .array(
      z.object({
        org: text,
        role: text,
        start: yearMonth,
        end: z.union([yearMonth, z.literal("present")]),
        highlights: z.array(text).default([]),
      }),
    )
    .default([]),
  skills: z
    .array(z.object({ group: text, items: z.array(text).min(1) }))
    .default([]),
});

// Every number needs a source so nothing shown is invented. Source is never rendered.
const sourced = { value: text, source: text };

const thumbnail = z.object({
  src: z
    .string()
    .regex(/^\/[a-z0-9/-]+$/, "path under public/ without extension"),
  alt: text,
  // Size of the largest export; sets the aspect ratio so nothing shifts on load.
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const projectSchema = z.object({
  title: text,
  tag: z.string().regex(/^[A-Z0-9]{2,8}$/, "2-8 uppercase letters or digits"),
  summary: text,
  role: text,
  period: text,
  duration: text.optional(),
  thumbnail: thumbnail.optional(),
  order: z.number().int(),
  // Drafts show in `pnpm dev` only, so a third project can be written in place before it ships.
  draft: z.boolean().default(false),
  stack: z.array(text).min(1),
  links: z.array(link).default([]),
  highlight: z.object({ ...sourced, caption: text }).optional(),
  constraints: z.array(text).default([]),
  tradeoffs: z.array(z.object({ choice: text, cost: text })).default([]),
  metrics: z.array(z.object({ ...sourced, label: text })).default([]),
});

export type Profile = z.infer<typeof profileSchema> & { about: string };
export type Chapter = { id: string; title: string; body: string };
export type Project = z.infer<typeof projectSchema> & {
  slug: string;
  body: string;
  intro: string; // markdown before the first "## " heading (usually empty)
  chapters: Chapter[]; // one per "## " heading, heading removed from body
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Splits a case study into its "## " chapters so the page can place structured data beside them.
export function splitChapters(md: string): {
  intro: string;
  chapters: Chapter[];
} {
  const [intro, ...parts] = md.split(/^## /m);
  return {
    intro: intro.trim(),
    chapters: parts.map((p) => {
      const nl = p.indexOf("\n");
      const title = (nl < 0 ? p : p.slice(0, nl)).trim();
      return {
        id: slugify(title),
        title,
        body: nl < 0 ? "" : p.slice(nl).trim(),
      };
    }),
  };
}

function validate<T extends z.ZodType>(
  schema: T,
  data: unknown,
  file: string,
): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success)
    throw new Error(`${file}:\n${z.prettifyError(result.error)}`);
  return result.data;
}

export function parseProfile(raw: string, file = "profile.md"): Profile {
  const { data, content } = matter(raw);
  return { ...validate(profileSchema, data, file), about: content.trim() };
}

export function parseProject(slug: string, raw: string): Project {
  const file = `projects/${slug}.md`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    throw new Error(`${file}: file name must be kebab-case`);
  const { data, content } = matter(raw);
  const project = validate(projectSchema, data, file);
  const headings = [...content.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  const missing = CASE_STUDY_SECTIONS.filter((s) => !headings.includes(s));
  if (missing.length)
    throw new Error(`${file}: missing sections: ${missing.join(", ")}`);
  const body = content.trim();
  return { ...project, slug, body, ...splitChapters(body) };
}

export function getProfile(): Profile {
  return parseProfile(
    fs.readFileSync(path.join(CONTENT_DIR, "profile.md"), "utf8"),
  );
}

export function thumbnailFiles(src: string): string[] {
  return THUMBNAIL_WIDTHS.flatMap((w) =>
    ["avif", "webp"].map((ext) => `${src}-${w}.${ext}`),
  );
}

export function getProjects(): Project[] {
  const dir = path.join(CONTENT_DIR, "projects");
  const projects = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_")) // _template.md is a starter, not a page
    .map((f) =>
      parseProject(f.slice(0, -3), fs.readFileSync(path.join(dir, f), "utf8")),
    )
    .filter((p) => !p.draft || process.env.NODE_ENV === "development")
    .sort((a, b) => a.order - b.order);
  // A missing export would ship a broken image; fail the build instead.
  for (const p of projects) {
    const missing = p.thumbnail
      ? thumbnailFiles(p.thumbnail.src).filter(
          (f) => !fs.existsSync(path.join(process.cwd(), "public", f)),
        )
      : [];
    if (missing.length)
      throw new Error(
        `projects/${p.slug}.md: thumbnail files missing in public/: ${missing.join(", ")}`,
      );
  }
  return projects;
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug);
}
