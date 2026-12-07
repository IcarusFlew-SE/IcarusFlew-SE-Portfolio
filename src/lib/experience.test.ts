import { describe, expect, it } from "vitest";
import {
  detectTier,
  isSoftwareRenderer,
  resolveMode,
  type Env,
} from "./experience";

const strong: Env = {
  reducedMotion: false,
  saveData: false,
  cores: 8,
  memory: 8,
  webgl: true,
};

describe("detectTier", () => {
  it("gives full effects to a strong device", () => {
    expect(detectTier(strong)).toBe(3);
  });

  it("drops to 0 for reduced motion or data saver", () => {
    expect(detectTier({ ...strong, reducedMotion: true })).toBe(0);
    expect(detectTier({ ...strong, saveData: true })).toBe(0);
  });

  it("drops to 1 without WebGL, 2 on weak hardware", () => {
    expect(detectTier({ ...strong, webgl: false })).toBe(1);
    expect(detectTier({ ...strong, cores: 2 })).toBe(2);
    expect(detectTier({ ...strong, memory: 2 })).toBe(2);
  });

  it("treats missing deviceMemory (Safari/Firefox) as fine", () => {
    expect(detectTier({ ...strong, memory: undefined })).toBe(3);
  });
});

describe("resolveMode", () => {
  it("defaults to the interactive view", () => {
    expect(resolveMode({ param: null, saved: null })).toBe("dynamic");
  });

  it("URL beats saved choice beats default; invalid values are ignored", () => {
    expect(resolveMode({ param: "static", saved: "dynamic" })).toBe("static");
    expect(resolveMode({ param: null, saved: "static" })).toBe("static");
    expect(resolveMode({ param: "junk", saved: "junk" })).toBe("dynamic");
  });
});

describe("isSoftwareRenderer", () => {
  it("flags CPU rasterisers and passes real GPUs", () => {
    for (const r of [
      "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)",
      "llvmpipe (LLVM 15.0.7, 256 bits)",
      "Microsoft Basic Render Driver",
    ])
      expect(isSoftwareRenderer(r)).toBe(true);
    for (const r of [
      "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0)",
      "Apple GPU",
      "Mali-G78",
    ])
      expect(isSoftwareRenderer(r)).toBe(false);
  });
});
