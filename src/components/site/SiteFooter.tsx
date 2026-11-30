import { getProfile } from "@/lib/content";
import { Sun } from "./Ornaments";
import { siteNav } from "./SiteHeader";

export function SiteFooter() {
  const profile = getProfile();
  return (
    <footer className="border-line bg-surface/70 relative z-[4] mt-28 border-t">
      <div className="mx-auto grid max-w-[82rem] gap-8 px-[max(5vw,16px)] pt-14 pb-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-1">
          <span className="block size-16 shrink-0">
            <Sun />
          </span>
          <p className="font-display text-2xl leading-tight font-semibold tracking-[0.14em] uppercase">
            {profile.handle ?? profile.name}
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="font-display mb-2 text-lg font-semibold tracking-[0.18em] uppercase">
            Navigate
          </h2>
          <ul>
            {siteNav(profile.resume).map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="text-muted hover:text-accent inline-flex min-h-10 items-center"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-display mb-2 text-lg font-semibold tracking-[0.18em] uppercase">
            Elsewhere
          </h2>
          <ul>
            {profile.links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  rel="me"
                  className="text-muted hover:text-accent inline-flex min-h-10 items-center"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="border-line text-muted flex flex-wrap justify-between gap-x-8 gap-y-2 border-t pt-5 font-mono text-xs tracking-wider uppercase sm:col-span-2 lg:col-span-3">
          <span>
            Phaethon after Hendrick Goltzius, 1588 /{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Phaeton,_from_The_Four_Disgracers_MET_DP108230.jpg"
              className="underline underline-offset-2"
            >
              The Met, CC0
            </a>
          </span>
          {/* Filled in by the interactive view (Effects); hidden otherwise. */}
          <span hidden>
            Phaethon has fallen{" "}
            <span data-fell className="text-ink">
              0
            </span>{" "}
            m
          </span>
        </p>
      </div>
    </footer>
  );
}
