"use client";

import { useEffect, useRef } from "react";
import { counterText, easeToward, loaderTarget } from "@/lib/loader";
import { STORAGE } from "@/lib/storage";

// First visit per session, interactive view only (the head script in layout.tsx decides and adds
// .loading or .no-loader before paint). The page is already rendered underneath, so content is
// never delayed; CSS fades the overlay out on its own after 3.2 s even if this never runs.
// Ends by flying its sun into the sun menu button: one object, new job.
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const sun = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!el || html.classList.contains("no-loader")) return;

    let done = false;
    let real = 0.3;
    let shown = 0;
    let frame = 0;
    const t0 = performance.now();

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(frame);
      try {
        sessionStorage.setItem(STORAGE.loaded, "1");
      } catch {}
      if (num.current) num.current.textContent = "100";
      el.dataset.done = "";
      const target = document.getElementById("sun")?.getBoundingClientRect();
      if (sun.current && target) {
        const dx = target.left + target.width / 2 - innerWidth / 2;
        const dy = target.top + target.height / 2 - innerHeight / 2;
        sun.current.style.transition =
          "transform 900ms cubic-bezier(0.65, 0, 0.25, 1), opacity 300ms ease 800ms";
        sun.current.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${target.width / 120})`;
        sun.current.style.opacity = "0";
      }
      // As the sun lands, the headline rises (globals.css, "landing"): the one page-load moment.
      setTimeout(() => {
        html.classList.remove("loading");
        html.classList.add("landing");
      }, 650);
      setTimeout(() => html.classList.add("no-loader"), 1300);
    };

    // Real progress: fonts, then the hero images decoded, then the window load event.
    document.fonts?.ready.then(() => (real = Math.max(real, 0.6)));
    Promise.all(
      [...document.querySelectorAll<HTMLImageElement>("main img")]
        .slice(0, 3)
        .map((i) => i.decode().catch(() => {})),
    ).then(() => (real = Math.max(real, 0.85)));
    if (document.readyState === "complete") real = 1;
    else addEventListener("load", () => (real = 1), { once: true });

    const tick = (now: number) => {
      shown = easeToward(shown, loaderTarget((now - t0) / 1000, real));
      if (num.current) num.current.textContent = counterText(shown);
      if (sun.current) {
        sun.current.style.transform = `translate3d(0, ${40 - 80 * shown}px, 0) scale(${0.35 + 0.65 * shown})`;
        sun.current.style.opacity = String(0.4 + 0.6 * shown);
      }
      if (shown > 0.995) finish();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish();
    addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <>
      <div className="loader" ref={root} aria-hidden="true">
        <div className="loader-fog" />
        <div className="relative mt-[210px] text-center">
          <p className="font-display m-0 text-[clamp(4.5rem,12vw,8rem)] leading-none tabular-nums">
            <span ref={num}>00</span>
          </p>
          <p className="text-muted mt-2 text-sm">Raising the sun</p>
        </div>
        <button
          type="button"
          tabIndex={-1}
          onClick={() =>
            dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
          }
          className="border-line absolute right-[var(--sun-right)] bottom-[max(18px,env(safe-area-inset-bottom,0px))] min-h-11 rounded border px-3 text-sm"
        >
          Skip <kbd>Esc</kbd>
        </button>
      </div>
      <div className="loader-sun" ref={sun} aria-hidden="true" />
    </>
  );
}
