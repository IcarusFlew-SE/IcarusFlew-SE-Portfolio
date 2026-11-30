// Interactive view, tier 1+ (needs no WebGL): the libraries that make the page feel physical. Loaded by Effects
// with a dynamic import (its own chunk), never on reduced motion, never in the static view.
//   lenis  = smooth wheel scrolling (touch stays native), so the fall glides instead of stepping
//   gsap   = scroll-scrubbed scenes: hero layers drift apart, chapter stars turn, card images parallax
//   motion = springs under the pointer: cards tilt toward it, the main button leans to it
// Everything is transform/opacity and fully undone by the returned stop().
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { animate } from "motion";

gsap.registerPlugin(ScrollTrigger);

const SPRING = { type: "spring", stiffness: 260, damping: 22 } as const;

export function startEnhance(): () => void {
  const cleanups: (() => void)[] = [];
  const on = <K extends keyof HTMLElementEventMap>(
    el: HTMLElement,
    type: K,
    fn: (e: HTMLElementEventMap[K]) => void,
  ) => {
    el.addEventListener(type, fn);
    cleanups.push(() => el.removeEventListener(type, fn));
  };

  // --- lenis, driven by gsap's ticker so the whole page has one animation loop ---
  const lenis = new Lenis({ lerp: 0.11, autoRaf: false });
  const raf = (t: number) => lenis.raf(t * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  cleanups.push(() => {
    gsap.ticker.remove(raf);
    gsap.ticker.lagSmoothing(500, 33); // gsap's default
    lenis.destroy();
  });

  // The page holds still while the sun menu is open.
  const menu = document.getElementById(
    "site-menu",
  ) as HTMLDetailsElement | null;
  if (menu)
    on(menu, "toggle", () => (menu.open ? lenis.stop() : lenis.start()));

  // Scroll speed winds the sun's rays (the menu button answers the scroll wheel).
  const rays = document.querySelector("#sun .sun-rays-wrap");
  let angle = 0;
  lenis.on("scroll", ({ velocity }: { velocity: number }) => {
    angle += velocity * 0.5;
    if (rays) gsap.set(rays, { rotation: angle, svgOrigin: "0 0" });
  });

  // --- gsap scroll scenes ---
  const ctx = gsap.context(() => {
    const leaveHero = {
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: true,
    };
    // Layers drift apart as you leave the hero: headline slower than the page, roundel slower still.
    gsap.to("#hero-title", {
      yPercent: -22,
      ease: "none",
      scrollTrigger: leaveHero,
    });
    gsap.to(".roundel", {
      yPercent: 10,
      ease: "none",
      scrollTrigger: leaveHero,
    });
    // The scroll prompt has done its job once you scroll.
    gsap.to("#hero .scroll-badge", {
      autoAlpha: 0,
      ease: "none",
      scrollTrigger: { ...leaveHero, end: "30% top" },
    });

    for (const star of gsap.utils.toArray<SVGElement>(".chapter-rule > svg"))
      gsap.fromTo(
        star,
        { rotation: -90 },
        {
          rotation: 90,
          ease: "none",
          scrollTrigger: {
            trigger: star.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );

    for (const img of gsap.utils.toArray<HTMLElement>("#work li img"))
      gsap.fromTo(
        img,
        // Small enough that the uncropped screenshot loses only a sliver at its edges.
        { yPercent: -2.5, scale: 1.06 },
        {
          yPercent: 2.5,
          scale: 1.06,
          ease: "none",
          scrollTrigger: {
            trigger: img.closest("li"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
  });
  cleanups.push(() => ctx.revert());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  // --- motion springs, fine pointers only (no hover on touch) ---
  if (matchMedia("(pointer: fine)").matches) {
    // Motion springs a plain {a, b} per element and we write the transform ourselves, so a
    // stopped spring can never repaint the element after cleanup (motion's own element
    // renderer flushes one more frame after stop()).
    type Spring = { st: { a: number; b: number }; anim?: { stop: () => void } };
    const springs = new Map<HTMLElement, Spring>();
    const spring = (
      el: HTMLElement,
      a: number,
      b: number,
      fmt: (a: number, b: number) => string,
    ) => {
      let s = springs.get(el);
      if (!s) springs.set(el, (s = { st: { a: 0, b: 0 } }));
      const st = s.st;
      s.anim?.stop();
      s.anim = animate(
        st,
        { a, b },
        {
          ...SPRING,
          onUpdate: () => (el.style.transform = fmt(st.a, st.b)),
        },
      );
    };
    const tilt = (x: number, y: number) => `rotateX(${x}deg) rotateY(${y}deg)`;
    const lean = (x: number, y: number) => `translate(${x}px, ${y}px)`;

    for (const card of document.querySelectorAll<HTMLElement>("#work li > a")) {
      const li = card.parentElement!;
      li.style.perspective = "1200px";
      on(card, "pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        spring(card, -py * 5, px * 6, tilt);
      });
      on(card, "pointerleave", () => spring(card, 0, 0, tilt));
      cleanups.push(() => (li.style.perspective = ""));
    }

    for (const el of document.querySelectorAll<HTMLElement>(
      "[data-magnetic]",
    )) {
      on(el, "pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        spring(el, dx * 0.25, dy * 0.35, lean);
      });
      on(el, "pointerleave", () => spring(el, 0, 0, lean));
    }

    cleanups.push(() => {
      for (const [el, s] of springs) {
        s.anim?.stop();
        el.style.transform = "";
      }
    });
  }

  return () => {
    for (const fn of cleanups.reverse()) fn();
  };
}
