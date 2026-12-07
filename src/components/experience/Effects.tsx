"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { PHAETHON, phaethonSrcSet } from "@/components/site/Roundel";
import { useExperience } from "@/lib/experience";
import { fallPose, followStep, type FallPose } from "@/lib/fall";

// Tier 3: the WebGL sky in the roundel (raw WebGL, its own chunk, after the fall is running).
const Sky = dynamic(() => import("./Sky"), { ssr: false });

// The interactive view's effects, loaded only in that view (ExperienceRoot, next/dynamic):
// - Phaethon falls out of the hero roundel and down the right-hand strip as you scroll;
// - the roundel's clouds part;
// - a lantern of light follows a fine pointer;
// - an altimeter in the right strip shows how far through the story you are.
// This chunk has no libraries; tier 1+ adds ./enhance (lenis, gsap, motion), tier 3 adds ./Sky.
// All motion is transform/opacity, one rAF per scroll frame.
export default function Effects() {
  const faller = useRef<HTMLPictureElement>(null);
  const lamp = useRef<HTMLDivElement>(null);
  const alt = useRef<HTMLDivElement>(null);
  const tier = useExperience((s) => s.tier);

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.view = "dynamic";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rest = document.getElementById("phaethon-rest");
    const hero = document.getElementById("hero");
    const clouds = [...document.querySelectorAll<HTMLElement>("[data-cloud]")];
    const fell = document.querySelector<HTMLElement>("[data-fell]");
    const fig = faller.current;
    if (reduced || !rest || !hero || !fig) {
      html.classList.remove("fall-room");
      return () => {
        delete html.dataset.view;
      };
    }
    html.classList.add("falling", "fall-room");
    if (fell?.parentElement) fell.parentElement.hidden = false;

    let raf = 0;
    // The figure follows its scroll pose with a little weight (followStep); frames keep coming
    // only until it settles, so a still page draws nothing.
    let cur: FallPose | undefined;
    let spin = 0;
    let lastY = scrollY;
    const frame = () => {
      raf = 0;
      const r = rest.getBoundingClientRect(); // read first, then write: no layout thrash
      const target = fallPose({
        scrollY,
        viewportW: innerWidth,
        viewportH: innerHeight,
        docH: document.documentElement.scrollHeight,
        heroBottom: hero.offsetTop + hero.offsetHeight,
        rest: r,
      });
      const f = followStep(cur ?? target, target, spin, scrollY - lastY);
      lastY = scrollY;
      cur = f.pose;
      spin = f.spin;
      const pose = f.pose;
      if (!f.settled) queue();
      fig.style.transform = `translate3d(${pose.x}px, ${pose.y}px, 0) rotate(${pose.rotate + spin}deg) scale(${pose.scale})`;
      fig.style.opacity = String(pose.opacity);
      for (const c of clouds) {
        const d = Number(c.dataset.cloud);
        c.style.transform = d
          ? `translate3d(${d * pose.clouds * 75}%, 0, 0)`
          : `translate3d(0, ${pose.clouds * 80}%, 0)`;
        c.style.opacity = String(1 - pose.clouds * 0.9);
      }
      useExperience.setState({ clouds: pose.clouds });
      // A playful closer, not a real unit: he starts at 12,000 m and lands at the footer.
      if (fell)
        fell.textContent = Math.round(pose.progress * 12000).toLocaleString(
          "en",
        );
      const a = alt.current;
      if (a) {
        a.style.setProperty("--p", String(pose.progress));
        a.dataset.alt = `${Math.round((1 - pose.progress) * 12000).toLocaleString("en")} m`;
      }
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    const ro = new ResizeObserver(queue);
    ro.observe(document.body);
    frame();

    // Lantern: only for a fine pointer (no hover on touch screens).
    const fine = matchMedia("(pointer: fine)").matches;
    const l = lamp.current;
    const move = (e: PointerEvent) => {
      if (!l || e.pointerType === "touch") return;
      l.dataset.on = "";
      l.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      useExperience.setState({
        pointer: { x: e.clientX / innerWidth, y: e.clientY / innerHeight },
      });
    };
    const leave = () => l && delete l.dataset.on;
    if (fine) {
      addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
    }

    // Tier 1+ (any device that allows motion): smooth scroll, scroll scenes and springs, loaded only now (after the fall works).
    let stopEnhance: (() => void) | undefined;
    let cancelled = false;
    if (tier >= 1)
      import("./enhance").then((m) => {
        if (!cancelled) stopEnhance = m.startEnhance();
      });

    return () => {
      cancelled = true;
      stopEnhance?.();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      ro.disconnect();
      html.classList.remove("falling", "fall-room");
      delete html.dataset.view;
      for (const c of clouds) c.removeAttribute("style");
      if (fell?.parentElement) fell.parentElement.hidden = true;
    };
  }, [tier]);

  return (
    <>
      <picture className="faller" ref={faller}>
        <source
          type="image/avif"
          srcSet={phaethonSrcSet("avif")}
          sizes="420px"
        />
        <img
          className="engraving"
          src={`${PHAETHON.src}-480.webp`}
          srcSet={phaethonSrcSet("webp")}
          sizes="420px"
          width={480}
          height={503}
          alt=""
        />
      </picture>
      <div className="lamp" ref={lamp} aria-hidden="true" />
      {/* Decorative scroll gauge; the footer states the same thing in text. */}
      <div className="altimeter" ref={alt} aria-hidden="true">
        <span className="altimeter-mark" />
      </div>
      {tier === 3 && <Sky />}
    </>
  );
}
