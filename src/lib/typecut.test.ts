import { describe, expect, it } from "vitest";
import { RAMP, toGlyphs } from "./typecut";

describe("toGlyphs", () => {
  it("maps paper to a space, ink to the densest glyph, transparent to paper", () => {
    const px = [
      255, 255, 255, 255, 0, 0, 0, 255, 0, 0, 0, 0, 128, 128, 128, 255,
    ];
    const [row] = toGlyphs(px, 4, 1);
    expect(row[0]).toBe(" ");
    expect(row[1]).toBe(RAMP.at(-1));
    expect(row[2]).toBe(" ");
    expect(RAMP.indexOf(row[3])).toBeGreaterThan(2);
  });

  it("light glyphs on a dark ground: bright pixels are dense", () => {
    const [row] = toGlyphs([255, 255, 255, 255, 0, 0, 0, 255], 2, 1, true);
    expect(row).toBe(`${RAMP.at(-1)} `);
  });
});
