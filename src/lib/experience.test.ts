import { describe, expect, it } from "vitest";
import { detectTier, resolveMode, type Env } from "./experience";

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
  it("defaults to dynamic on capable devices, static at tier 0", () => {
    expect(resolveMode({ param: null, saved: null, tier: 2 })).toBe("dynamic");
    expect(resolveMode({ param: null, saved: null, tier: 0 })).toBe("static");
  });

  it("URL beats saved choice beats default; invalid values are ignored", () => {
    expect(resolveMode({ param: "static", saved: "dynamic", tier: 3 })).toBe(
      "static",
    );
    expect(resolveMode({ param: null, saved: "dynamic", tier: 0 })).toBe(
      "dynamic",
    );
    expect(resolveMode({ param: "junk", saved: "junk", tier: 3 })).toBe(
      "dynamic",
    );
  });
});
