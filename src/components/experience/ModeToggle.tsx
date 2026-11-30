"use client";

import { useExperience } from "@/lib/experience";

// Hidden until JS runs, so no-JS visitors never see a dead button.
// Pressed = interactive view (loader, falling figure, lantern, slow rotations).
// Visible label says what a visitor controls ("Motion"); the name adds that it is the view.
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
      className="group aria-pressed:border-gold border-line hover:text-accent inline-flex min-h-11 items-center gap-2 rounded border px-3 text-sm"
    >
      {/* State dot: a lit sun when on, an empty ring when off (not colour alone). */}
      <span
        aria-hidden="true"
        className="border-gold group-aria-pressed:bg-gold size-2.5 rounded-full border transition-colors group-aria-pressed:shadow-[0_0_8px_var(--gold)]"
      />
      Motion<span className="sr-only"> (interactive view)</span>
      <span aria-hidden="true" className="text-muted">
        {on ? "on" : "off"}
      </span>
    </button>
  );
}
