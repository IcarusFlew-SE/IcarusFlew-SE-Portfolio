import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Markdown } from "@/components/Markdown";
import { ChapterRail } from "@/components/site/ChapterRail";
import { ChapterHeading, ROMAN } from "@/components/site/Ornaments";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Thumbnail } from "@/components/Thumbnail";
import { TypeCut } from "@/components/experience/TypeCut";
import {
  CASE_STUDY_SECTIONS,
  getProject,
  getProjects,
  type Project,
} from "@/lib/content";

// Static export: only slugs from /content/projects exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/work/[slug]">,
): Promise<Metadata> {
  const project = getProject((await props.params).slug);
  if (!project) return {};
  // A child openGraph replaces the layout's whole object, so the image is repeated here.
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      type: "article",
      title: project.title,
      description: project.summary,
      url: `/work/${project.slug}/`,
      images: [{ url: "/og.png", width: 1200, height: 630 }],
    },
  };
}

const label = "text-muted text-sm";
const [PROBLEM, ARCHITECTURE, , OUTCOME] = CASE_STUDY_SECTIONS;

// The structured front matter sits inside the chapter it belongs to, after the prose.
function extras(p: Project): Partial<Record<string, ReactNode>> {
  return {
    [PROBLEM]: p.constraints.length > 0 && (
      <div className="mt-8">
        <h3 className={label}>Constraints</h3>
        <ul className="stars mt-4 grid gap-3">
          {p.constraints.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    ),
    [ARCHITECTURE]: p.tradeoffs.length > 0 && (
      <div className="mt-10">
        <h3 className={label}>Trade-offs</h3>
        <dl className="mt-4">
          {p.tradeoffs.map((t) => (
            <div
              key={t.choice}
              className="border-line grid gap-x-8 gap-y-1 border-t py-4 sm:grid-cols-2"
            >
              <dt className="font-medium">{t.choice}</dt>
              <dd className="text-muted">
                <span className="sr-only">Cost: </span>
                {t.cost}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    ),
    [OUTCOME]: p.metrics.length > 0 && (
      <dl className="border-gold mt-10 grid border-t border-l sm:grid-cols-2">
        {p.metrics.map((m) => (
          <div
            key={m.label}
            className="border-gold flex flex-col-reverse justify-end gap-2 border-r border-b p-5"
          >
            <dt className={label}>{m.label}</dt>
            <dd className="font-display text-4xl leading-none font-semibold lining-nums tabular-nums">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
    ),
  };
}

export default async function WorkPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const projects = getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next =
    projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  const more = extras(project);

  const meta = [
    ["Role", project.role],
    ["Year", project.period],
    ["Duration", project.duration],
    ["Stack", project.stack.join(", ")],
  ].filter((m): m is [string, string] => !!m[1]);
  const [primary, ...secondary] = project.links;

  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="mx-auto max-w-[82rem] px-[max(5vw,16px)] pt-10 pb-12"
      >
        <Link
          href="/#work"
          className="hover:text-accent inline-flex min-h-11 items-center gap-2 text-sm"
        >
          <span aria-hidden="true">&larr;</span> All work
        </Link>

        <header className="mt-8 grid items-end gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <p className="text-gilt-ink text-sm">Case study</p>
            <h1 className="font-display mt-4 text-[clamp(3rem,8vw,5.5rem)] leading-[0.92] font-semibold text-balance">
              {project.title}
            </h1>
            <p className="mt-6 max-w-[52ch] text-xl leading-snug">
              {project.summary}
            </p>
            {primary && (
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={primary.href}
                  className="bg-accent text-on-accent inline-flex min-h-12 items-center gap-2 rounded px-5 font-medium transition-transform active:scale-95"
                >
                  {primary.label}
                  <span aria-hidden="true" className="nudge">
                    &#8599;
                  </span>
                </a>
                {secondary.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className="decoration-line hover:decoration-accent inline-flex min-h-11 items-center font-medium underline underline-offset-[6px]"
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          {project.highlight && (
            <p className="border-gold border-l-2 pl-6">
              <span className="font-display block text-[clamp(4rem,9vw,6.5rem)] leading-none font-semibold lining-nums tabular-nums">
                {project.highlight.value}
              </span>
              <span className="text-muted mt-3 block max-w-[28ch] text-lg">
                {project.highlight.caption}
              </span>
            </p>
          )}
        </header>

        {/* Meta strip (DESIGN.md section 4): Role, Year, Duration, Stack. */}
        <dl className="border-gold mt-12 grid gap-x-8 gap-y-5 border-y py-6 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.6fr_0.6fr_2fr]">
          {meta.map(([k, v]) => (
            <div key={k}>
              <dt className={label}>{k}</dt>
              <dd className="mt-1">{v}</dd>
            </div>
          ))}
        </dl>

        {project.thumbnail && (
          <div data-typecut className="frame relative mt-14">
            <Thumbnail
              image={project.thumbnail}
              eager
              sizes="(min-width: 82rem) 74rem, 90vw"
              className="block h-auto w-full"
            />
          </div>
        )}

        {/* timeline-scope lets each rail link read its chapter's view timeline (.rail-fill, U5). */}
        <div
          className="mt-20 grid gap-16 lg:grid-cols-[13rem_minmax(0,46rem)]"
          style={{
            ["timelineScope" as string]: project.chapters
              .map((_, i) => `--ch-${i}`)
              .join(", "),
          }}
        >
          <aside className="hidden lg:block">
            <ChapterRail
              items={project.chapters.map((c, i) => ({
                id: c.id,
                label: c.title,
                numeral: ROMAN[i],
              }))}
            />
          </aside>
          <article>
            {project.intro && <Markdown>{project.intro}</Markdown>}
            {project.chapters.map((c, i) => (
              <section
                key={c.id}
                id={c.id}
                aria-labelledby={`${c.id}-title`}
                className="border-line scroll-mt-8 border-t pt-10 pb-14 first:border-t-0 first:pt-0"
                style={{ ["viewTimelineName" as string]: `--ch-${i}` }}
              >
                <ChapterHeading
                  id={`${c.id}-title`}
                  numeral={ROMAN[i]}
                  anchor={c.id}
                >
                  {c.title}
                </ChapterHeading>
                <div className="mt-6">
                  <Markdown>{c.body}</Markdown>
                </div>
                {more[c.title]}
              </section>
            ))}
          </article>
        </div>

        {next && (
          <Link
            href={`/work/${next.slug}/`}
            className="group border-gold mt-8 grid gap-6 border-y py-10 sm:grid-cols-[1fr_auto] sm:items-end md:grid-cols-[1fr_16rem_auto]"
          >
            <span>
              <span className="text-gilt-ink block text-sm">
                Next case study
              </span>
              <span className="font-display group-hover:text-accent mt-3 block text-[clamp(2.4rem,6vw,4rem)] leading-none font-semibold transition-colors">
                {next.title}
              </span>
              <span className="text-muted mt-3 block max-w-[60ch]">
                {next.summary}
              </span>
            </span>
            {/* Decorative preview: the link's name is the title above, so the image is alt="". */}
            {next.thumbnail && (
              <span className="plate border-line hidden overflow-hidden rounded border md:block">
                <Thumbnail
                  image={{ ...next.thumbnail, alt: "" }}
                  sizes="16rem"
                  className="block h-auto w-full"
                />
              </span>
            )}
            <span
              aria-hidden="true"
              className="nudge font-display text-accent text-5xl"
            >
              &rarr;
            </span>
          </Link>
        )}
      </main>
      <SiteFooter />
      <TypeCut />
    </>
  );
}
