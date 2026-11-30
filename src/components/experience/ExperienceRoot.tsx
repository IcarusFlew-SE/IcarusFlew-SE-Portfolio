"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { initExperience, useExperience } from "@/lib/experience";
import type { DynamicViewProps } from "./DynamicView";

// Separate chunk, browser only: static-view visitors never download it or the effect libraries inside it.
const DynamicView = dynamic(() => import("./DynamicView"), { ssr: false });

export function ExperienceRoot(props: DynamicViewProps) {
  const ready = useExperience((s) => s.ready);
  const mode = useExperience((s) => s.mode);
  useEffect(initExperience, []);
  return ready && mode === "dynamic" ? <DynamicView {...props} /> : null;
}
