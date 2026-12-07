import Link from "next/link";
import type { ReactNode } from "react";
import { withBase } from "@/lib/basePath";
import { getProfile } from "@/lib/content";
import { MenuEnhancer } from "./MenuEnhancer";
import { Roll, Sun } from "./Ornaments";
import { ThemeToggle } from "./ThemeToggle";

// Max 4 items (PRD F9). Anchors resolve from any page because they point at the home page.
export function siteNav(resume?: string) {
  return [
    { href: "/#work", label: "Work" },
    { href: "/#about", label: "About" },
    { href: "/#contact", label: "Contact" },
    ...(resume ? [{ href: resume, label: "Resume" }] : []),
  ].map((n) => ({ ...n, href: withBase(n.href) })); // rendered as plain <a>, which Next does not prefix
}

export function SiteHeader({ children }: { children?: ReactNode }) {
  const profile = getProfile();
  const nav = siteNav(profile.resume);
  return (
    <header className="border-line border-b">
      <div className="mx-auto flex min-h-[72px] max-w-[82rem] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 pr-[calc(var(--sun-right)+var(--sun-size)+12px)] pl-[max(5vw,16px)]">
        <Link
          href="/"
          className="font-display inline-flex min-h-11 items-center text-xl font-semibold tracking-[0.16em] uppercase"
        >
          {profile.handle ?? profile.name}
        </Link>
        {/* The toggles appear only once JS runs. Below sm they get their own reserved row, so their
            arrival never wraps the header and shifts the page (CLS seen in Lighthouse at 412 px). */}
        <div className="flex min-h-11 basis-full items-center gap-2 sm:basis-auto">
          {children}
          <ThemeToggle />
        </div>
      </div>

      {/* A native <details>: opens and closes without JavaScript; MenuEnhancer adds Esc and auto-close. */}
      <details className="sun-menu" id="site-menu">
        <summary aria-label="Menu" id="sun">
          <Sun bars />
        </summary>
        {/* data-lenis-prevent: the panel scrolls natively, never the page behind it. */}
        <nav aria-label="Site" className="menu-panel" data-lenis-prevent>
          <ul className="grid gap-1">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href}>
                  <Roll>{n.label}</Roll>
                </a>
              </li>
            ))}
          </ul>
          <p className="text-muted mt-10 text-sm">Tap the sun again to close</p>
        </nav>
      </details>
      <MenuEnhancer />
    </header>
  );
}
