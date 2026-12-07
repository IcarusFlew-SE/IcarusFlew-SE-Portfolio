"use client";

import { useState, useSyncExternalStore } from "react";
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

  function cycle() {
    const next = nextTheme(theme);
    const root = document.documentElement;
    if (next === "system") delete root.dataset.theme;
    else root.dataset.theme = next;
    try {
      if (next === "system") localStorage.removeItem(STORAGE.theme);
      else localStorage.setItem(STORAGE.theme, next);
    } catch {}
    setTheme(next);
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
