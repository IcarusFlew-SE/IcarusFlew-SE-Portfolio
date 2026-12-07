// Type-cut on screenshot plates, browser part (lazy chunk, loaded by TypeCut).
// A plate scrolled into view first shows its image set in glyphs, then the glyphs fade to the real
// <img> underneath: once per image per session. The image itself is never touched (LCP, alt text).
import { STORAGE } from "@/lib/storage";
import { toGlyphs } from "@/lib/typecut";

const CELL = 8; // CSS px per glyph column
const HOLD_MS = 650;
const FADE_MS = 700;

function readSeen(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(STORAGE.typecut) ?? "[]"));
  } catch {
    return new Set();
  }
}
function markSeen(seen: Set<string>, src: string) {
  seen.add(src);
  try {
    sessionStorage.setItem(STORAGE.typecut, JSON.stringify([...seen]));
  } catch {}
}

export function startTypeCut(): () => void {
  const seen = readSeen();
  const timers: number[] = [];
  const canvases: HTMLCanvasElement[] = [];

  async function run(plate: HTMLElement) {
    const img = plate.querySelector("img");
    if (!img) return;
    await img.decode().catch(() => {});
    const key = img.currentSrc || img.src;
    if (!img.naturalWidth || seen.has(key)) return;
    markSeen(seen, key);

    const w = img.offsetWidth;
    const h = img.offsetHeight;
    const cols = Math.max(8, Math.round(w / CELL));
    const rows = Math.max(4, Math.round(h / (CELL * 1.6)));
    const sample = document.createElement("canvas");
    sample.width = cols;
    sample.height = rows;
    const sctx = sample.getContext("2d", { willReadFrequently: true });
    if (!sctx) return;
    sctx.drawImage(img, 0, 0, cols, rows);
    // Gold glyphs on the dark plate: bright pixels become dense glyphs.
    const lines = toGlyphs(
      sctx.getImageData(0, 0, cols, rows).data,
      cols,
      rows,
      true,
    );

    const dpr = Math.min(devicePixelRatio || 1, 2);
    const c = document.createElement("canvas");
    c.className = "type-cut-canvas";
    c.setAttribute("aria-hidden", "true");
    Object.assign(c.style, {
      left: `${img.offsetLeft}px`,
      top: `${img.offsetTop}px`,
      width: `${w}px`,
      height: `${h}px`,
      transitionDuration: `${FADE_MS}ms`,
    });
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    plate.append(c); // appended first so CSS resolves its tokens (light-dark()) to real colours
    canvases.push(c);
    const cs = getComputedStyle(c);
    ctx.scale(dpr, dpr);
    ctx.fillStyle = cs.color;
    ctx.font = `${CELL * 1.5}px ${cs.fontFamily}`;
    ctx.textBaseline = "top";
    const ch = h / rows;
    const cw = w / cols;
    lines.forEach((line, y) => {
      for (let x = 0; x < line.length; x++)
        if (line[x] !== " ") ctx.fillText(line[x], x * cw, y * ch);
    });
    timers.push(
      window.setTimeout(() => {
        c.style.opacity = "0";
        timers.push(window.setTimeout(() => c.remove(), FADE_MS + 50));
      }, HOLD_MS),
    );
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          io.unobserve(e.target);
          void run(e.target as HTMLElement);
        }
    },
    { threshold: 0.4 },
  );
  document
    .querySelectorAll<HTMLElement>("[data-typecut]")
    .forEach((p) => io.observe(p));

  return () => {
    io.disconnect();
    timers.forEach(clearTimeout);
    canvases.forEach((c) => c.remove());
  };
}
