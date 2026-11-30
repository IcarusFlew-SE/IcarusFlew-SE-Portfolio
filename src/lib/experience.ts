import { create } from "zustand";

// Two views of the same content: "static" (plain HTML, always works) and "dynamic" (the interactive experience).
export type Mode = "static" | "dynamic";
// 0 static only, 1 CSS 3D, 2 cheap effects, 3 full effects (see docs/01-plan.md).
export type Tier = 0 | 1 | 2 | 3;

export type Env = {
  reducedMotion: boolean;
  saveData: boolean;
  cores: number;
  memory?: number; // GB; undefined in Safari/Firefox (API missing)
  webgl: boolean;
};

export function detectTier(e: Env): Tier {
  if (e.reducedMotion || e.saveData) return 0;
  if (!e.webgl) return 1;
  // Missing deviceMemory is treated as fine: Safari/Firefox never report it.
  if (e.cores < 4 || (e.memory !== undefined && e.memory < 4)) return 2;
  return 3;
}

const isMode = (v: string | null): v is Mode =>
  v === "static" || v === "dynamic";

// URL (?mode=) beats a saved choice, which beats the device default.
export function resolveMode(o: {
  param: string | null;
  saved: string | null;
  tier: Tier;
}): Mode {
  if (isMode(o.param)) return o.param;
  if (isMode(o.saved)) return o.saved;
  return o.tier > 0 ? "dynamic" : "static";
}

function readEnv(): Env {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  let webgl = false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext(); // free the probe context
  } catch {}
  return {
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: nav.connection?.saveData === true,
    cores: nav.hardwareConcurrency ?? 0,
    memory: nav.deviceMemory,
    webgl,
  };
}

type ExperienceState = {
  ready: boolean;
  mode: Mode;
  tier: Tier;
  setMode: (mode: Mode) => void;
};

// Shared interaction state. Later phases add scroll, velocity and pointer here.
export const useExperience = create<ExperienceState>((set) => ({
  ready: false,
  mode: "static",
  tier: 0,
  setMode: (mode) => {
    try {
      localStorage.setItem("mode", mode);
    } catch {}
    set({ mode });
  },
}));

// Browser only. Runs once per page load.
export function initExperience() {
  if (useExperience.getState().ready) return;
  const tier = detectTier(readEnv());
  let saved: string | null = null;
  try {
    saved = localStorage.getItem("mode");
  } catch {}
  const param = new URLSearchParams(location.search).get("mode");
  useExperience.setState({
    ready: true,
    tier,
    mode: resolveMode({ param, saved, tier }),
  });
}
