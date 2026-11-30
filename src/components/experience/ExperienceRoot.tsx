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
  return ready && mode === "dynamic" ? <Effects /> : null;
}
