import Link from "next/link";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { PHAETHON_TYPE } from "@/components/site/phaethonType";

export const metadata = { title: "Page not found" };

// Root not-found: static export writes it to 404.html, which GitHub Pages serves for any unknown URL.
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="mx-auto grid max-w-3xl justify-items-start gap-6 px-[max(5vw,16px)] py-24"
      >
        {/* Phaethon cut into type (scripts/bake-typecut.mjs): plain text, no JS, no image request. */}
        <pre aria-hidden="true" className="type-cut">
          {PHAETHON_TYPE}
        </pre>
        <p className="chapter-num">404</p>
        <h1 className="font-display text-[clamp(2.6rem,6vw,4.2rem)] leading-none font-medium text-balance">
          Flew a little off course.
        </h1>
        <p className="text-muted max-w-[48ch] text-lg">
          This page doesn&apos;t exist, or it has moved.
        </p>
        <Link
          href="/"
          className="bg-accent text-on-accent inline-flex min-h-12 items-center rounded px-5 font-medium transition-transform active:scale-95"
        >
          Back to the home page
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
