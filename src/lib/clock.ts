// Local time for a fixed time zone (pure, so it is testable). Used by the hero's utility row.

export type Clock = {
  hhmm: string;
  hour: number;
  day: boolean;
  offset: string;
};

// "Day" is when the sun is up, roughly; Kuala Lumpur sits near the equator, so 07-19 all year.
const DAY_START = 7;
const DAY_END = 19;

export function localClock(date: Date, timeZone: string): Clock {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const hour = Number(get("hour"));
  return {
    hhmm: `${get("hour")}:${get("minute")}`,
    hour,
    day: hour >= DAY_START && hour < DAY_END,
    offset: get("timeZoneName"), // e.g. "GMT+8"
  };
}

export function isTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}
