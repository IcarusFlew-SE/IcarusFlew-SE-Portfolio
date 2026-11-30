import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/Markdown";
import { Thumbnail } from "@/components/Thumbnail";
import { getProject, getProjects } from "@/lib/content";

// Static export: only slugs from /content/projects exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/work/[slug]">,
): Promise<Metadata> {
  const project = getProject((await props.params).slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function WorkPage(props: PageProps<"/work/[slug]">) {
  const project = getProject((await props.params).slug);
  if (!project) notFound();

  return (
    <main id="main" className="mx-auto max-w-3xl px-6 py-16">
      <Link
        href="/#work"
        className="hover:text-accent inline-flex min-h-11 items-center font-mono text-sm"
      >
        &larr; All work
      </Link>

      <header className="border-line mt-8 border-b pb-8">
        <p className="text-accent font-mono text-xs">{project.tag}</p>
        <h1 className="font-display mt-2 text-5xl">{project.title}</h1>
        <p className="mt-4 text-lg">{project.summary}</p>
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 font-mono text-xs">
          <dt className="opacity-70">Role</dt>
          <dd>{project.role}</dd>
          <dt className="opacity-70">Year</dt>
          <dd>{project.period}</dd>
          {project.duration && (
            <>
              <dt className="opacity-70">Duration</dt>
              <dd>{project.duration}</dd>
            </>
          )}
          <dt className="opacity-70">Stack</dt>
          <dd>{project.stack.join(", ")}</dd>
        </dl>
        {project.links.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-x-6">
            {project.links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="text-accent inline-flex min-h-11 items-center underline"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        {project.thumbnail && (
          <div className="mt-8">
            <Thumbnail image={project.thumbnail} eager />
          </div>
        )}
      </header>

      {project.highlight && (
        <p className="border-line mt-8 border-b pb-8">
          <span className="font-display block text-6xl">
            {project.highlight.value}
          </span>
          <span className="mt-2 block">{project.highlight.caption}</span>
        </p>
      )}

      {project.constraints.length > 0 && (
        <section aria-label="Constraints" className="mt-8">
          <h2 className="font-mono text-xs opacity-70">Constraints</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {project.constraints.map((c) => (
              <li
                key={c}
                className="border-line border px-2 py-1 font-mono text-xs"
              >
                {c}
              </li>
            ))}
          </ul>
        </section>
      )}

      {project.tradeoffs.length > 0 && (
        <section aria-label="Trade-offs" className="mt-8">
          <h2 className="font-mono text-xs opacity-70">Trade-offs</h2>
          <dl className="mt-2">
            {project.tradeoffs.map((t) => (
              <div key={t.choice} className="border-line border-t py-2">
                <dt className="font-medium">{t.choice}</dt>
                <dd className="opacity-80">{t.cost}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {project.metrics.length > 0 && (
        <dl className="border-line mt-8 flex flex-wrap gap-x-10 gap-y-4 border-b pb-8">
          {project.metrics.map((m) => (
            <div key={m.label}>
              <dt className="font-mono text-xs opacity-70">{m.label}</dt>
              <dd className="font-display text-3xl">{m.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <article className="mt-8">
        <Markdown>{project.body}</Markdown>
      </article>
    </main>
  );
}
