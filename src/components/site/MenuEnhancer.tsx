"use client";

import { useEffect } from "react";

// Progressive enhancement for the <details> sun menu: Esc closes it and returns focus to the sun,
// following a link closes it, and everything behind is inert (no hidden focus) while it is open.
export function MenuEnhancer() {
  useEffect(() => {
    const menu = document.getElementById(
      "site-menu",
    ) as HTMLDetailsElement | null;
    if (!menu) return;
    const summary = menu.querySelector("summary");
    // Everything the full-screen panel covers: the header's top row, the page and the footer.
    const behind = [
      ...document.querySelectorAll<HTMLElement>("header > div, main, footer"),
    ];

    const onToggle = () => {
      for (const el of behind) el.inert = menu.open;
      if (menu.open) menu.querySelector<HTMLAnchorElement>("nav a")?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menu.open) {
        menu.open = false;
        summary?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest("nav a")) menu.open = false;
    };
    menu.addEventListener("toggle", onToggle);
    menu.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      menu.removeEventListener("toggle", onToggle);
      menu.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  return null;
}
