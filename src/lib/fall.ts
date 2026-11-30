// Phaethon's fall: where the figure sits for a given scroll position (pure, so it is testable).
// He rests in the hero roundel, then tumbles out into the strip the content leaves free on the right.

export const FIGURE = { w: 480, h: 503 } as const; // the element's unscaled size (phaethon-480)
export const NARROW = 960; // below this, content is one column and the figure falls dimmed at the edge

export type Rect = { left: number; top: number; width: number; height: number };
export type FallInput = {
  scrollY: number;
  viewportW: number;
  viewportH: number;
  docH: number;
  heroBottom: number; // document y where the hero ends
  rest: Rect; // the roundel figure's rect in the viewport right now
};
export type FallPose = {
  x: number; // translate for the unscaled element, rotated and scaled around its centre
  y: number;
  scale: number;
  rotate: number;
  opacity: number;
  clouds: number; // 0 = clouds closed, 1 = fully parted
  progress: number; // 0..1 through the whole page
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function fallPose(i: FallInput): FallPose {
  const narrow = i.viewportW < NARROW;
  const leave = smooth(clamp(i.scrollY / Math.max(1, i.heroBottom * 0.75)));
  const progress = clamp(i.scrollY / Math.max(1, i.docH - i.viewportH));

  // Falling size and centre: inside the right strip (27vw) on wide screens, at the edge on narrow ones.
  const fallW = narrow
    ? Math.min(200, i.viewportW * 0.45)
    : clamp(i.viewportW * 0.21, 200, 420);
  const fallH = (fallW * FIGURE.h) / FIGURE.w;
  const sway = Math.sin(progress * 10) * i.viewportW * 0.012;
  const fallCx =
    (narrow ? i.viewportW - fallW * 0.3 : i.viewportW * 0.865) + sway;
  const fallCy = lerp(
    i.viewportH * 0.12 + fallH / 2,
    i.viewportH - fallH * 0.55,
    progress,
  );

  const restCx = i.rest.left + i.rest.width / 2;
  const restCy = i.rest.top + i.rest.height / 2;
  const cx = lerp(restCx, fallCx, leave);
  const cy = lerp(restCy, fallCy, leave);

  return {
    x: cx - FIGURE.w / 2,
    y: cy - FIGURE.h / 2,
    scale: lerp(i.rest.width / FIGURE.w, fallW / FIGURE.w, leave),
    rotate: lerp(0, -12, leave) + progress * 160,
    opacity: narrow ? lerp(1, 0.2, leave) : 1,
    clouds: clamp(i.scrollY / Math.max(1, i.viewportH * 0.5)),
    progress,
  };
}
