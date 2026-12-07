"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";

type Item = { id: string; label: string; numeral: string };

// Case-study chapter list. Plain anchor links (work without JS); JS only marks the chapter in view.
export function ChapterRail({ items }: { items: Item[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => !!el);
    // A chapter is "current" while it crosses a band just above the middle of the screen.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="Chapters" className="sticky top-24">
      <p className="text-muted mb-3 text-sm">Chapters</p>
      <ol className="border-line border-l">
        {items.map((i, n) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              style={{ ["--ch" as string]: `--ch-${n}` }}
              className={clsx(
                "rail-fill relative -ml-px flex min-h-11 items-baseline gap-3 border-l-2 py-2 pl-4 transition-colors",
                active === i.id
                  ? "border-gold text-ink"
                  : "text-muted hover:text-ink border-transparent",
              )}
            >
              <span className="font-display text-gilt-ink w-7 shrink-0 font-semibold">
                {i.numeral}
              </span>
              <span className="leading-snug">{i.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
