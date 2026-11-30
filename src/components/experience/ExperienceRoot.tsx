"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { initExperience, useExperience } from "@/lib/experience";

// Separate chunk, browser only: static-view visitors never download the effects.
const Effects = dynamic(() => import("./Effects"), { ssr: false });

export function ExperienceRoot() {
  const ready = useExperience((s) => s.ready);
  const mode = useExperience((s) => s.mode);
  useEffect(initExperience, []);
  // The static view gives the fall's strip back at once, even before Effects has loaded
  // (Effects adds it again when it mounts, and removes it under reduced motion).
  useEffect(() => {
    if (ready && mode === "static")
      document.documentElement.classList.remove("fall-room");
  }, [ready, mode]);
  return ready && mode === "dynamic" ? <Effects /> : null;
}
