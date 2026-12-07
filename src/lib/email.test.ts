import { describe, expect, it } from "vitest";
import { scramble, unscramble } from "./email";

describe("email scramble", () => {
  it("hides the address and round-trips it", () => {
    const e = "first.last+tag@example.co.uk";
    const code = scramble(e);
    expect(code).not.toContain("@");
    expect(code).not.toContain("example");
    expect(unscramble(code)).toBe(e);
  });
});
