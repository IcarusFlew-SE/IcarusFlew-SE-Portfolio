import { create } from "zustand";
import { STORAGE } from "./storage";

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

// URL (?mode=) beats a saved choice; otherwise the interactive view, on every device.
// Weak devices still get it: Effects degrades by itself (no fall under reduced motion).
export function resolveMode(o: {
  param: string | null;
  saved: string | null;
}): Mode {
  if (isMode(o.param)) return o.param;
  if (isMode(o.saved)) return o.saved;
  return "dynamic";
}

// Software rasterisers (no GPU: headless Chrome, blocklisted drivers, some VMs) draw shaders on the
// CPU and block the page for seconds. Sky checks its own context with this and hands back to the CSS sky.
export const isSoftwareRenderer = (name: string) =>
  /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);

function readEnv(): Env {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  return {
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: nav.connection?.saveData === true,
    cores: nav.hardwareConcurrency ?? 0,
    memory: nav.deviceMemory,
    // API presence only: creating a probe context here blocked hydration for 1-2 s on software GL
    // (Lighthouse: 10 s TBT). Sky makes the real context later and checks the renderer itself.
    webgl: typeof WebGLRenderingContext !== "undefined",
  };
}

type ExperienceState = {
  ready: boolean;
  mode: Mode;
  tier: Tier;
  // Written every frame by Effects and read with getState() in render loops (never selected
  // by React components, so they cause no re-renders).
  clouds: number; // 0 closed .. 1 parted
  pointer: { x: number; y: number }; // 0..1 across the viewport
  setMode: (mode: Mode) => void;
};

// Shared interaction state: the view, the device tier, and live scroll/pointer values.
export const useExperience = create<ExperienceState>((set) => ({
  ready: false,
  mode: "static",
  tier: 0,
  clouds: 0,
  pointer: { x: 0.5, y: 0.5 },
  setMode: (mode) => {
    try {
      localStorage.setItem(STORAGE.mode, mode);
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
    saved = localStorage.getItem(STORAGE.mode);
  } catch {}
  const param = new URLSearchParams(location.search).get("mode");
  const mode = resolveMode({ param, saved });
  useExperience.setState({ ready: true, tier, mode });
  // ?mode= is a one-off switch: remember it, then drop it so the address bar and shared links stay clean.
  if (param !== null) {
    if (isMode(param))
      try {
        localStorage.setItem(STORAGE.mode, mode);
      } catch {}
    const url = new URL(location.href);
    url.searchParams.delete("mode");
    history.replaceState(history.state, "", url);
  }
}
