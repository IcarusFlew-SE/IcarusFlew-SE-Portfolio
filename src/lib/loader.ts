// Loader timing (pure). The counter follows real progress but never faster than a short
// minimum pace, so it reads as one smooth moment; after MAX_S it finishes no matter what.

export const MIN_S = 1.6;
export const MAX_S = 2.5;

// real: 0..1 from actual work done (DOM, fonts, images). elapsed: seconds since start.
export function loaderTarget(elapsed: number, real: number) {
  if (elapsed >= MAX_S) return 1;
  const t = Math.min(1, Math.max(0, elapsed / MIN_S));
  const pace = 1 - (1 - t) ** 3; // ease-out
  return Math.min(Math.max(0, Math.min(1, real)), pace);
}

// One frame of easing toward the target: smooth, never jumps, never goes backwards.
export function easeToward(shown: number, target: number, k = 0.14) {
  return target <= shown ? shown : shown + (target - shown) * k;
}

export const counterText = (shown: number) =>
  String(Math.min(100, Math.round(shown * 100))).padStart(2, "0");
