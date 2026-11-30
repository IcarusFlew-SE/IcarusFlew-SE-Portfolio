import Link from "next/link";
import { Markdown } from "@/components/Markdown";
import { ExperienceRoot } from "@/components/experience/ExperienceRoot";
import { ModeToggle } from "@/components/experience/ModeToggle";
import { Thumbnail } from "@/components/Thumbnail";
import { getProfile, getProjects } from "@/lib/content";

const nav = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

const sectionTitle = "font-display text-3xl";
const navLink = "inline-flex min-h-11 items-center px-2 hover:text-accent";

export default function Home() {
  const profile = getProfile();
  const projects = getProjects();

  return (
    <>
      <header className="border-line mx-auto flex max-w-3xl items-center justify-between border-b px-6">
        <span className="font-mono text-sm">{profile.name}</span>
        <div className="flex items-center gap-2">
          <nav aria-label="Sections" data-static-view>
            <ul className="flex gap-2 text-sm">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className={navLink}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ModeToggle />
        </div>
      </header>

      <main id="main" className="mx-auto max-w-3xl px-6 py-24">
        <div data-static-view className="space-y-24">
          <section aria-labelledby="hero-name">
            <h1 id="hero-name" className="font-display text-5xl sm:text-6xl">
              {profile.name}
            </h1>
            <p className="text-accent mt-3 font-mono text-sm">{profile.role}</p>
            <p className="mt-6 max-w-xl text-lg">{profile.tagline}</p>
            {(profile.location || profile.availability) && (
              <p className="mt-4 font-mono text-xs opacity-70">
                {[profile.location, profile.availability]
                  .filter(Boolean)
                  .join(" / ")}
              </p>
            )}
          </section>

          <section id="work" aria-labelledby="work-title">
            <h2 id="work-title" className={sectionTitle}>
              Selected work
            </h2>
            <ol className="border-line mt-8 border-t">
              {projects.map((p, i) => (
                <li key={p.slug} className="border-line border-b">
                  {/* Card anatomy (DESIGN.md 4): eyebrow, title, outcome, thumbnail; one link. */}
                  <Link href={`/work/${p.slug}/`} className="group block py-6">
                    <span className="text-accent block font-mono text-xs">
                      {p.tag}
                    </span>
                    <span className="font-display group-hover:text-accent mt-1 block text-2xl">
                      {p.title}
                    </span>
                    <span className="mt-2 block">{p.summary}</span>
                    <span className="mt-2 block font-mono text-xs opacity-70">
                      {p.period} / {p.stack.join(", ")}
                    </span>
                    {p.thumbnail && (
                      <span className="mt-6 block">
                        <Thumbnail image={p.thumbnail} eager={i === 0} />
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <section id="about" aria-labelledby="about-title">
            <h2 id="about-title" className={sectionTitle}>
              About
            </h2>
            <div className="mt-6">
              <Markdown>{profile.about}</Markdown>
            </div>
          </section>

          {profile.experience.length > 0 && (
            <section aria-labelledby="exp-title">
              <h2 id="exp-title" className={sectionTitle}>
                Experience
              </h2>
              <ol className="border-line mt-8 border-t">
                {profile.experience.map((e) => (
                  <li
                    key={`${e.org}-${e.start}`}
                    className="border-line border-b py-6"
                  >
                    <p className="font-mono text-xs opacity-70">
                      {e.start} - {e.end}
                    </p>
                    <h3 className="mt-1 text-lg">
                      {e.role}, {e.org}
                    </h3>
                    {e.highlights.length > 0 && (
                      <ul className="mt-2 list-disc pl-5">
                        {e.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {profile.skills.length > 0 && (
            <section aria-labelledby="skills-title">
              <h2 id="skills-title" className={sectionTitle}>
                Skills
              </h2>
              <dl className="mt-8 space-y-4">
                {profile.skills.map((s) => (
                  <div key={s.group} className="sm:flex sm:gap-6">
                    <dt className="font-mono text-xs opacity-70 sm:w-40 sm:pt-1">
                      {s.group}
                    </dt>
                    <dd>{s.items.join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section id="contact" aria-labelledby="contact-title">
            <h2 id="contact-title" className={sectionTitle}>
              Contact
            </h2>
            <ul className="mt-6 flex flex-wrap gap-x-6">
              <li>
                <a href={`mailto:${profile.email}`} className={navLink}>
                  {profile.email}
                </a>
              </li>
              {profile.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className={navLink} rel="me">
                    {l.label}
                  </a>
                </li>
              ))}
              {profile.resume && (
                <li>
                  <a href={profile.resume} className={navLink}>
                    Resume (PDF)
                  </a>
                </li>
              )}
            </ul>
          </section>
        </div>
        <ExperienceRoot
          profile={{
            name: profile.name,
            role: profile.role,
            tagline: profile.tagline,
          }}
          projects={projects.map(({ slug, tag, title, summary }) => ({
            slug,
            tag,
            title,
            summary,
          }))}
        />
      </main>
    </>
  );
}
