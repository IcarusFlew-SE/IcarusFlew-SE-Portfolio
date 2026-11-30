import { describe, expect, it } from "vitest";
import { isTimeZone, localClock } from "./clock";

const KL = "Asia/Kuala_Lumpur";

describe("localClock", () => {
  it("converts UTC to Kuala Lumpur time (UTC+8, no DST)", () => {
    const c = localClock(new Date("2026-06-01T01:05:00Z"), KL);
    expect(c).toEqual({ hhmm: "09:05", hour: 9, day: true, offset: "GMT+8" });
  });

  it("wraps past midnight and marks night", () => {
    const c = localClock(new Date("2026-06-01T16:30:00Z"), KL);
    expect(c.hhmm).toBe("00:30");
    expect(c.day).toBe(false);
  });

  it("treats 19:00 as night and 07:00 as day", () => {
    expect(localClock(new Date("2026-06-01T11:00:00Z"), KL).day).toBe(false);
    expect(localClock(new Date("2026-05-31T23:00:00Z"), KL).day).toBe(true);
  });
});

describe("isTimeZone", () => {
  it("accepts IANA zones and rejects junk", () => {
    expect(isTimeZone(KL)).toBe(true);
    expect(isTimeZone("Mars/Olympus")).toBe(false);
  });
});
