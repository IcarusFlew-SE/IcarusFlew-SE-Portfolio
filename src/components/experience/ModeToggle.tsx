"use client";

import { useExperience } from "@/lib/experience";

// Hidden until JS runs, so no-JS visitors never see a dead button.
export function ModeToggle() {
  const ready = useExperience((s) => s.ready);
  const mode = useExperience((s) => s.mode);
  const setMode = useExperience((s) => s.setMode);
  if (!ready) return null;

  const on = mode === "dynamic";
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setMode(on ? "static" : "dynamic")}
      className="border-line hover:text-accent aria-pressed:bg-ink aria-pressed:text-paper inline-flex min-h-11 items-center rounded border px-3 font-mono text-xs"
    >
      Interactive view
    </button>
  );
}
