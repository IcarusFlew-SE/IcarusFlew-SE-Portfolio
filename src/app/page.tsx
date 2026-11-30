import clsx from "clsx";
import Link from "next/link";
import { Markdown } from "@/components/Markdown";
import { Thumbnail } from "@/components/Thumbnail";
import { ExperienceRoot } from "@/components/experience/ExperienceRoot";
import { ModeToggle } from "@/components/experience/ModeToggle";
import { CopyEmail } from "@/components/site/CopyEmail";
import { Loader } from "@/components/site/Loader";
import { LocalTime } from "@/components/site/LocalTime";
import { Band } from "@/components/site/Ornaments";
import { Roundel } from "@/components/site/Roundel";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getProfile, getProjects } from "@/lib/content";

const wrap = "mx-auto max-w-[82rem] px-[max(5vw,16px)]";
// Sections after the hero sit above the falling figure (z-3) and keep the right strip clear.
const section = `${wrap} rail relative z-[4] scroll-mt-6`;

export default function Home() {
  const profile = getProfile();
  const projects = getProjects();
  const utility = [profile.location, profile.availability].filter(Boolean);

  return (
    <>
      <Loader />
      <SiteHeader>
        <ModeToggle />
      </SiteHeader>

      <main id="main">
        {/* Hero: greeting and statement on the left, Phaethon's roundel on the right. */}
        <section
          id="hero"
          aria-labelledby="hero-title"
          className={`${wrap} grid items-center gap-x-[clamp(2rem,5vw,5rem)] gap-y-10 py-[clamp(2.5rem,6vh,5rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]`}
        >
          <div className="grid justify-items-start gap-6">
            <Band as="p" small>
              Welcome
            </Band>
            <p className="mt-2 text-lg">
              Hello, I&apos;m{" "}
              <span className="font-medium">{profile.name}</span>
              {profile.handle && (
                <span className="text-muted"> ({profile.handle})</span>
              )}
              .
            </p>
            <h1
              id="hero-title"
              className="font-display max-w-[16ch] text-[clamp(2.6rem,5.4vw,4.6rem)] leading-[0.98] font-medium text-balance"
            >
              {profile.tagline}
            </h1>
            {profile.intro && (
              <p className="text-muted max-w-[52ch] text-lg">{profile.intro}</p>
            )}
            <p className="text-muted flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tracking-widest uppercase">
              <span>
                {profile.role}
                {utility.map((u) => ` / ${u}`)}
              </span>
              {profile.timezone && <LocalTime timeZone={profile.timezone} />}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="#work"
                data-magnetic
                className="bg-accent text-on-accent inline-flex min-h-12 items-center rounded px-5 font-medium transition-[scale] active:scale-95"
              >
                See the work
              </a>
              <a
                href="#about"
                className="decoration-line hover:decoration-accent inline-flex min-h-11 items-center font-medium underline underline-offset-[6px]"
              >
                More about me &rsaquo;
              </a>
              {profile.resume && (
                <a
                  href={profile.resume}
                  className="decoration-line hover:decoration-accent inline-flex min-h-11 items-center font-medium underline underline-offset-[6px]"
                >
                  Resume (PDF)
                </a>
              )}
            </div>
            <a href="#work" className="scroll-badge">
              <svg
                viewBox="0 0 120 120"
                className="spin"
                style={{ ["--spin" as string]: "24s" }}
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="badge-path"
                    d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"
                  />
                </defs>
                <text>
                  <textPath href="#badge-path">
                    Scroll down · scroll down · scroll down ·
                  </textPath>
                </text>
              </svg>
              <span className="sr-only">Scroll down to work</span>
              <span
                aria-hidden="true"
                className="border-ink grid size-10 place-items-center rounded-full border"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M8 2v11M3 8.5l5 5 5-5" />
                </svg>
              </span>
            </a>
          </div>
          <Roundel inscription={profile.inscription} />
        </section>

        {/* Work: one card per project, strongest first; the whole card is one link. */}
        <section
          id="work"
          aria-labelledby="work-title"
          className={`${section} mt-12`}
        >
          <Band id="work-title" numeral="I">
            Selected work
          </Band>
          {/* Staggered: the image swaps sides on every other card (never a uniform grid). */}
          <ul className="mt-12 grid gap-14">
            {projects.map((p, i) => {
              const flip = i % 2 === 1;
              return (
                <li key={p.slug} className="reveal">
                  <Link
                    href={`/work/${p.slug}/`}
                    className={clsx(
                      "group border-ink bg-surface grid border transition-shadow duration-300 hover:shadow-[6px_6px_0_var(--gold)] focus-visible:shadow-[6px_6px_0_var(--gold)]",
                      flip
                        ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
                        : "md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]",
                    )}
                  >
                    <span
                      className={clsx(
                        "border-ink block min-h-56 overflow-hidden border-b bg-[#1a120c] md:border-b-0",
                        flip ? "md:order-last md:border-l" : "md:border-r",
                      )}
                    >
                      {p.thumbnail && (
                        <Thumbnail
                          image={p.thumbnail}
                          eager={i === 0}
                          sizes="(min-width: 60rem) 42vw, 100vw"
                          className="block h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      )}
                    </span>
                    <span className="flex flex-col justify-center gap-3 p-[clamp(1.25rem,3vw,2.5rem)]">
                      <span className="text-gilt-ink font-mono text-xs tracking-widest uppercase">
                        {String(i + 1).padStart(2, "0")} / {p.tag} / {p.period}
                      </span>
                      <span className="font-display text-[clamp(2rem,3.4vw,2.8rem)] leading-[0.95] font-semibold text-balance">
                        {p.title}
                      </span>
                      <span className="text-lg leading-snug">{p.summary}</span>
                      {p.highlight && (
                        <span className="border-gold text-muted mt-1 flex flex-wrap items-baseline gap-x-3 border-l-2 pl-4">
                          <span className="font-display text-ink text-4xl font-semibold lining-nums tabular-nums">
                            {p.highlight.value}
                          </span>
                          {p.highlight.caption}
                        </span>
                      )}
                      <span className="text-muted font-mono text-xs tracking-wider uppercase">
                        {p.stack.slice(0, 4).join(" / ")}
                      </span>
                      <span className="text-accent mt-2 inline-flex min-h-11 w-fit items-center gap-2 font-medium underline decoration-1 underline-offset-[6px]">
                        Read the case study
                        <span aria-hidden="true" className="nudge">
                          &rarr;
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          id="about"
          aria-labelledby="about-title"
          className={`${section} mt-24`}
        >
          <Band id="about-title" numeral="II">
            About
          </Band>
          <div className="reveal mt-10 grid gap-12 md:grid-cols-2">
            <div className="text-muted [&_p:first-child]:text-ink [&_p:first-child]:text-lg">
              <Markdown>{profile.about}</Markdown>
            </div>
            <div>
              {profile.story && (
                <figure className="border-gold border-l-2 pl-5">
                  <p className="font-display text-xl leading-snug italic">
                    {profile.story}
                  </p>
                </figure>
              )}
              {profile.skills.length > 0 && (
                <dl className="mt-8">
                  {profile.skills.map((s) => (
                    <div
                      key={s.group}
                      className="border-line grid gap-1 border-t py-3 sm:grid-cols-[9rem_1fr] sm:gap-4"
                    >
                      <dt className="text-muted font-mono text-xs tracking-wider uppercase sm:pt-1">
                        {s.group}
                      </dt>
                      <dd>{s.items.join(", ")}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </section>

        <section
          id="contact"
          aria-labelledby="contact-title"
          className={`${section} mt-24`}
        >
          <Band id="contact-title" numeral="III">
            Contact
          </Band>
          <div className="reveal mt-10 grid gap-10 md:grid-cols-2">
            <div>
              <p className="font-display text-[clamp(2rem,3.4vw,2.8rem)] leading-none font-medium">
                Fly toward it.
              </p>
              <p className="text-muted mt-4 max-w-[40ch]">
                Email is the quickest way to reach me.
                {profile.availability && ` ${profile.availability}.`}
              </p>
            </div>
            <ul>
              <li className="border-line flex min-h-16 flex-wrap items-center justify-between gap-3 border-t">
                <a
                  href={`mailto:${profile.email}`}
                  className="font-display hover:text-accent text-[clamp(1.4rem,2.6vw,1.9rem)] [overflow-wrap:anywhere]"
                >
                  {profile.email}
                </a>
                <CopyEmail email={profile.email} />
              </li>
              {/* The whole row is the link, so the target spans the line. */}
              {profile.links.map((l) => (
                <li key={l.href} className="border-line border-t last:border-b">
                  <a
                    href={l.href}
                    rel="me"
                    className="font-display hover:text-accent flex min-h-16 items-center justify-between gap-3 text-[clamp(1.4rem,2.6vw,1.9rem)]"
                  >
                    {l.label}
                    <span aria-hidden="true" className="nudge text-xl">
                      &#8599;
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <SiteFooter />
      <ExperienceRoot />
    </>
  );
}
