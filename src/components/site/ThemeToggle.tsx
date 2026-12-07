"use client";

import { useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { STORAGE } from "@/lib/storage";
import { THEME_LABEL, nextTheme, parseTheme, type Theme } from "@/lib/theme";

const noop = () => () => {};
function readSaved(): Theme {
  try {
    return parseTheme(localStorage.getItem(STORAGE.theme));
  } catch {
    return "system";
  }
}

// Auto (follow the OS) -> Light (fresco) -> Dark (chiaroscuro). Hidden until JS runs.
export function ThemeToggle() {
  // false on the server and during hydration, true after: no mismatch, no effect.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const [theme, setTheme] = useState<Theme>(() =>
    typeof window === "undefined" ? "system" : readSaved(),
  );

  if (!mounted) return null;

  function apply(next: Theme) {
    const root = document.documentElement;
    if (next === "system") delete root.dataset.theme;
    else root.dataset.theme = next;
    try {
      if (next === "system") localStorage.removeItem(STORAGE.theme);
      else localStorage.setItem(STORAGE.theme, next);
    } catch {}
    flushSync(() => setTheme(next)); // the label changes inside the same snapshot
  }

  // Day to night (U3): the new palette grows as a circle from this button. Instant where View
  // Transitions are missing or motion is reduced. Focus never leaves the button.
  function cycle(e: React.MouseEvent<HTMLButtonElement>) {
    const next = nextTheme(theme);
    const root = document.documentElement;
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return apply(next);
    const b = e.currentTarget.getBoundingClientRect();
    const x = b.left + b.width / 2;
    const y = b.top + b.height / 2;
    const r = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    root.classList.add("theme-vt");
    const vt = document.startViewTransition(() => apply(next));
    vt.ready
      .then(
        () =>
          root.animate(
            {
              clipPath: [
                `circle(0 at ${x}px ${y}px)`,
                `circle(${r}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 520,
              easing: "cubic-bezier(0.65, 0, 0.25, 1)",
              pseudoElement: "::view-transition-new(root)",
            },
          ).finished,
      )
      .catch(() => {})
      .finally(() => root.classList.remove("theme-vt"));
  }

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Theme: ${THEME_LABEL[theme]}`}
      className="border-line hover:text-accent inline-flex min-h-11 items-center gap-2 rounded border px-3 text-sm"
    >
      {/* Sun = light, crescent = dark, half disc = follow the device. Label stays visible. */}
      <span aria-hidden="true" className={`theme-glyph theme-${theme}`} />
      {THEME_LABEL[theme]}
    </button>
  );
}
