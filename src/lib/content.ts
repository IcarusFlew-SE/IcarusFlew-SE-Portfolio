import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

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
  role: text,
  tagline: text,
  location: text.optional(),
  availability: text.optional(),
  email: z.email(),
  resume: z.string().startsWith("/").optional(),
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

const projectSchema = z.object({
  title: text,
  tag: z.string().regex(/^[A-Z0-9]{2,8}$/, "2-8 uppercase letters or digits"),
  summary: text,
  role: text,
  period: text,
  order: z.number().int(),
  stack: z.array(text).min(1),
  links: z.array(link).default([]),
  highlight: z.object({ ...sourced, caption: text }).optional(),
  constraints: z.array(text).default([]),
  tradeoffs: z.array(z.object({ choice: text, cost: text })).default([]),
  metrics: z.array(z.object({ ...sourced, label: text })).default([]),
});

export type Profile = z.infer<typeof profileSchema> & { about: string };
export type Project = z.infer<typeof projectSchema> & {
  slug: string;
  body: string;
};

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
  return { ...project, slug, body: content.trim() };
}

export function getProfile(): Profile {
  return parseProfile(
    fs.readFileSync(path.join(CONTENT_DIR, "profile.md"), "utf8"),
  );
}

export function getProjects(): Project[] {
  const dir = path.join(CONTENT_DIR, "projects");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) =>
      parseProject(f.slice(0, -3), fs.readFileSync(path.join(dir, f), "utf8")),
    )
    .sort((a, b) => a.order - b.order);
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug);
}
