"use client";

import { useSyncExternalStore } from "react";
import { localClock } from "@/lib/clock";

// Ticks once a minute, on the minute (the colon pulse shows it is live without a seconds counter).
function subscribe(onTick: () => void) {
  let interval = 0;
  const timeout = window.setTimeout(
    () => {
      onTick();
      interval = window.setInterval(onTick, 60_000);
    },
    60_000 - (Date.now() % 60_000),
  );
  return () => {
    clearTimeout(timeout);
    clearInterval(interval);
  };
}

// Live local time, e.g. "09:05 GMT+8 · Sun's up". Rendered only in the browser (time is not
// known at build time), so the server HTML simply ends at the location.
export function LocalTime({ timeZone }: { timeZone: string }) {
  // Snapshot is the minute as a number: stable between ticks, no re-render loop.
  const minute = useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 60_000),
    () => null,
  );
  if (minute === null) return null;

  const c = localClock(new Date(minute * 60_000), timeZone);
  const [h, m] = c.hhmm.split(":");
  return (
    <span className="inline-flex items-center gap-2">
      {/* The sun/moon glyph doubles as the separator, so a wrapped line never starts with "/". */}
      <span aria-hidden="true" className={c.day ? "clock-sun" : "clock-moon"} />
      <time
        className="tabular-nums"
        dateTime={new Date(minute * 60_000).toISOString()}
      >
        <span className="sr-only">
          {h}:{m}
        </span>
        {/* Split-flap tiles: keyed by value, so only a digit that changed remounts and flips. */}
        <span aria-hidden="true" className="flaps">
          {[...h].map((d, i) => (
            <span key={`h${i}${d}`} className="flap">
              {d}
            </span>
          ))}
          <span className="clock-colon">:</span>
          {[...m].map((d, i) => (
            <span key={`m${i}${d}`} className="flap">
              {d}
            </span>
          ))}
        </span>{" "}
        {c.offset}
      </time>
      <span className="sr-only">local time,</span>
      <span>{c.day ? "Sun's up" : "Under the stars"}</span>
    </span>
  );
}
