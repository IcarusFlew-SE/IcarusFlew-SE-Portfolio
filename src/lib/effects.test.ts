import { describe, expect, it } from "vitest";
import { FIGURE, fallPose, followStep, type FallInput } from "./fall";
import { MAX_S, counterText, easeToward, loaderTarget } from "./loader";
import { nextTheme, parseTheme } from "./theme";

const base: FallInput = {
  scrollY: 0,
  viewportW: 1440,
  viewportH: 900,
  docH: 5000,
  heroBottom: 900,
  rest: { left: 900, top: 200, width: 420, height: 440 },
};

describe("fallPose", () => {
  it("rests exactly on the roundel figure before scrolling", () => {
    const p = fallPose(base);
    expect(p.x + FIGURE.w / 2).toBeCloseTo(900 + 210);
    expect(p.y + FIGURE.h / 2).toBeCloseTo(200 + 220);
    expect(p.scale).toBeCloseTo(420 / FIGURE.w);
    expect(p.rotate).toBe(0);
    expect(p.clouds).toBe(0);
  });

  it("ends in the right strip, inside the viewport, after a full scroll", () => {
    const p = fallPose({ ...base, scrollY: base.docH - base.viewportH });
    const cx = p.x + FIGURE.w / 2;
    expect(cx).toBeGreaterThan(base.viewportW * 0.73); // the strip the content leaves free
    expect(cx).toBeLessThan(base.viewportW);
    expect(p.y + FIGURE.h / 2).toBeLessThan(base.viewportH);
    expect(p.progress).toBe(1);
    expect(p.clouds).toBe(1);
  });

  it("dims on narrow screens so text stays readable", () => {
    const p = fallPose({ ...base, viewportW: 390, scrollY: 3000 });
    expect(p.opacity).toBeLessThan(0.3);
  });

  it("survives a page shorter than the viewport", () => {
    const p = fallPose({ ...base, docH: 800, scrollY: 0 });
    expect(Number.isFinite(p.x) && Number.isFinite(p.progress)).toBe(true);
  });
});

describe("loader timing", () => {
  it("never runs ahead of real progress before the cap", () => {
    expect(loaderTarget(1, 0.3)).toBeLessThanOrEqual(0.3);
    expect(loaderTarget(0.2, 1)).toBeLessThan(0.5); // minimum pace
  });
  it("always finishes by the cap, even if loading stalls", () => {
    expect(loaderTarget(MAX_S, 0)).toBe(1);
  });
  it("eases forward and never goes backwards", () => {
    expect(easeToward(0.5, 0.4)).toBe(0.5);
    const n = easeToward(0.5, 1);
    expect(n).toBeGreaterThan(0.5);
    expect(n).toBeLessThan(1);
  });
  it("prints a two-digit counter up to 100", () => {
    expect(counterText(0.03)).toBe("03");
    expect(counterText(1.2)).toBe("100");
  });
});

describe("theme", () => {
  it("cycles system, light, dark and ignores bad saved values", () => {
    expect(nextTheme("system")).toBe("light");
    expect(nextTheme("dark")).toBe("system");
    expect(parseTheme("purple")).toBe("system");
    expect(parseTheme("dark")).toBe("dark");
  });
});

describe("followStep", () => {
  const a = fallPose(base);
  const b = fallPose({ ...base, scrollY: 2000 });

  it("trails the target, then lands on it exactly", () => {
    let f = followStep(a, b, 0, 0);
    expect(f.settled).toBe(false);
    expect(f.pose.y).toBeGreaterThan(Math.min(a.y, b.y));
    expect(f.pose.y).toBeLessThan(Math.max(a.y, b.y));
    for (let i = 0; i < 400 && !f.settled; i++)
      f = followStep(f.pose, b, f.spin, 0);
    expect(f.settled).toBe(true);
    expect(f.pose).toEqual(b);
  });

  it("spins with fast scrolling, within limits, and the spin dies away", () => {
    let f = followStep(b, b, 0, 400);
    expect(f.spin).toBeGreaterThan(0);
    expect(followStep(b, b, 0, 1e6).spin).toBe(25);
    for (let i = 0; i < 200 && !f.settled; i++)
      f = followStep(f.pose, b, f.spin, 0);
    expect(f.spin).toBe(0);
  });

  it("is already settled at rest", () => {
    expect(followStep(a, a, 0, 0)).toEqual({ pose: a, spin: 0, settled: true });
  });
});
