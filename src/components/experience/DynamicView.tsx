"use client";

import Link from "next/link";
import { useEffect } from "react";

export type DynamicViewProps = {
  profile: { name: string; role: string; tagline: string };
  projects: { slug: string; tag: string; title: string; summary: string }[];
};

// The interactive view. Phase 2 scaffold: same content as the static view, no effects yet.
// The node workspace, springs, scroll and canvas get built in here (docs/01-plan.md).
export default function DynamicView({ profile, projects }: DynamicViewProps) {
  // Static view stays visible until this has mounted, so there is never a blank screen.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.view = "dynamic";
    return () => {
      delete root.dataset.view;
    };
  }, []);

  return (
    <div>
      <p className="text-accent font-mono text-xs">Interactive view</p>
      <h1 className="font-display mt-2 text-5xl sm:text-6xl">{profile.name}</h1>
      <p className="mt-3 font-mono text-sm">{profile.role}</p>
      <p className="mt-6 max-w-xl text-lg">{profile.tagline}</p>

      <h2 className="font-display mt-16 text-3xl">Workspace</h2>
      <ul className="mt-8 flex flex-wrap gap-4">
        {projects.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/work/${p.slug}/`}
              className="group border-ink bg-surface hover:bg-accent hover:text-paper block rounded border px-4 py-3"
            >
              <span className="text-accent group-hover:text-paper block font-mono text-xs">
                {p.tag}
              </span>
              <span className="font-display block text-2xl">{p.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
