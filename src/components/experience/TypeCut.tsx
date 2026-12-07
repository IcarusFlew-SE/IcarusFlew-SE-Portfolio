"use client";

import { useEffect } from "react";
import { initExperience, useExperience } from "@/lib/experience";

// Screenshot plates develop from glyphs into the picture (typecut-run.ts, its own chunk).
// Interactive view, tier 2+ only (so never under reduced motion or data saver); JS off shows the image.
export function TypeCut() {
  useEffect(() => {
    initExperience();
    const { mode, tier } = useExperience.getState();
    if (mode !== "dynamic" || tier < 2) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    import("./typecut-run").then((m) => {
      if (!cancelled) stop = m.startTypeCut();
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);
  return null;
}
