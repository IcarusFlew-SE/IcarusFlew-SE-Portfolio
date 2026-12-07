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

// One frame of the figure following its scroll pose, so the fall has weight: the figure trails the
// target a little (k per frame), and scrolling fast adds a spin that dies away. Pure, so it is testable.
export type Follow = { pose: FallPose; spin: number; settled: boolean };
export function followStep(
  cur: FallPose,
  target: FallPose,
  spin: number,
  dy: number, // scroll distance since the last frame, px
  k = 0.16,
): Follow {
  const s = clamp((spin + dy * 0.05) * 0.9, -25, 25);
  const pose: FallPose = {
    x: lerp(cur.x, target.x, k),
    y: lerp(cur.y, target.y, k),
    scale: lerp(cur.scale, target.scale, k),
    rotate: lerp(cur.rotate, target.rotate, k),
    opacity: lerp(cur.opacity, target.opacity, k),
    clouds: lerp(cur.clouds, target.clouds, k),
    progress: target.progress, // the altimeter reads the true position
  };
  const settled =
    Math.abs(pose.x - target.x) < 0.1 &&
    Math.abs(pose.y - target.y) < 0.1 &&
    Math.abs(pose.rotate - target.rotate) < 0.05 &&
    Math.abs(pose.scale - target.scale) < 0.0005 &&
    Math.abs(s) < 0.05;
  // Snap when settled so the figure lands exactly on its pose (and on the roundel at the top).
  return settled
    ? { pose: target, spin: 0, settled }
    : { pose, spin: s, settled };
}
