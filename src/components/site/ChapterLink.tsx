"use client";

import { useState } from "react";

// "#" beside a chapter title. Without JS it is a plain link to the chapter (so its URL can be copied
// from the address bar); with JS a click copies the full link and says so.
export function ChapterLink({ id, title }: { id: string; title: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    const url = new URL(location.href);
    url.hash = id;
    history.replaceState(history.state, "", url);
    try {
      await navigator.clipboard.writeText(url.href);
      setState("copied");
    } catch {
      setState("failed"); // the hash is in the address bar now, ready to copy by hand
    }
    setTimeout(() => setState("idle"), 2200);
  }

  return (
    <a
      href={`#${id}`}
      onClick={copy}
      className="chapter-link text-muted hover:text-accent"
    >
      <span aria-hidden="true">#</span>
      <span className="sr-only">Copy link to {title}</span>
      <span aria-live="polite" className="chapter-link-status">
        {state === "copied"
          ? "Link copied"
          : state === "failed"
            ? "Link in address bar"
            : ""}
      </span>
    </a>
  );
}
