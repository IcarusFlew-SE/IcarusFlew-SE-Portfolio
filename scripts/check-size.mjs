// Size budget for the home page's first load. Run after `pnpm build`: `pnpm size`.
// Counts what the browser downloads before any interaction: the HTML, its CSS and its <script> tags,
// gzipped. The effects chunk loads later (interactive view only) and has its own budget.
// Budgets: docs/04-review-notes.md. Raise them deliberately, never to make a failing build pass.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { BASE_PATH } from "../src/lib/basePath.ts";

const KIB = 1024;
const BUDGET = {
  js: 150 * KIB, // first-load JS, gzip (baseline 2026-11-30: 139 KiB, almost all React + Next)
  css: 16 * KIB, // gzip
  html: 16 * KIB, // gzip
  effects: 6 * KIB, // the lazily loaded Effects chunk, gzip
  // Interactive view only, loaded after first paint (docs/04-review-notes.md, "Effect libraries"):
  enhance: 85 * KIB, // tier 1+: lenis + gsap/ScrollTrigger + motion (baseline 2026-11-30: 73 KiB)
  sky: 260 * KIB, // tier 3: three + r3f + drei PerformanceMonitor (baseline 2026-11-30: 238 KiB)
  heroImage: 24 * KIB, // phaethon-480.avif, the figure most visitors download
};

const out = path.resolve("out");
const html = fs.readFileSync(path.join(out, "index.html"), "utf8");
const gz = (buf) => zlib.gzipSync(buf, { level: 9 }).length;
// URLs carry the base path; files in out/ do not.
const read = (url) =>
  fs.readFileSync(path.join(out, url.split("?")[0].slice(BASE_PATH.length)));

// noModule scripts are legacy polyfills: modern browsers never download them.
const scripts = [...html.matchAll(/<script([^>]+)src="([^"]+\.js)"[^>]*>/g)]
  .filter((m) => !/nomodule/i.test(m[0]))
  .map((m) => m[2]);
const styles = [
  ...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+\.css)"/g),
].map((m) => m[1]);
const js = [...new Set(scripts)].reduce((n, s) => n + gz(read(s)), 0);
const css = [...new Set(styles)].reduce((n, s) => n + gz(read(s)), 0);

// Lazy chunks are found by a string only they contain, among JS files not in the first load:
// Effects = the fall's data hook, enhance = gsap's ticker setting, sky = the shader's uniform.
const chunks = path.join(out, "_next/static/chunks");
const lazy = fs
  .readdirSync(chunks)
  .filter((f) => f.endsWith(".js") && !scripts.some((s) => s.endsWith(f)))
  .map((f) => fs.readFileSync(path.join(chunks, f)));
const lazySize = (marker) =>
  lazy.filter((b) => b.includes(marker)).reduce((n, b) => n + gz(b), 0);
const effects = lazySize("data-fell");
const heroImage = fs.statSync(
  path.resolve("public/art/phaethon-480.avif"),
).size;

const rows = [
  ["First-load JS (gzip)", js, BUDGET.js],
  ["CSS (gzip)", css, BUDGET.css],
  ["Home HTML (gzip)", gz(Buffer.from(html)), BUDGET.html],
  ["Effects chunk (gzip, lazy)", effects, BUDGET.effects],
  ["Enhance chunk (gzip, lazy)", lazySize("lagSmoothing"), BUDGET.enhance],
  ["Sky chunk (gzip, lazy)", lazySize("uPart"), BUDGET.sky],
  ["Hero figure (AVIF 480)", heroImage, BUDGET.heroImage],
];

let failed = false;
for (const [name, bytes, budget] of rows) {
  const ok = bytes > 0 && bytes <= budget;
  failed ||= !ok;
  console.log(
    `${ok ? "ok  " : "FAIL"} ${name.padEnd(30)} ${(bytes / KIB).toFixed(1).padStart(7)} KiB / ${(budget / KIB).toFixed(0)} KiB`,
  );
}
if (failed) {
  console.error(
    "Size budget exceeded (or a file was not found). See docs/04-review-notes.md.",
  );
  process.exit(1);
}
