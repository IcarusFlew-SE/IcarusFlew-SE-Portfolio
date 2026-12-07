// Bakes the feTurbulence SVGs in textures/ into WebP files in public/textures/.
// SVG noise filters are rasterised on the CPU at every paint (about 1 s of main thread at first paint
// on a mid phone), so the site only ships the baked images. Run after editing an SVG:
//   node scripts/bake-textures.mjs
// Low-frequency textures are baked at half size and scaled up by CSS: no visible difference.
import fs from "node:fs";
import { chromium } from "@playwright/test";

const jobs = [
  { name: "plaster", w: 600, h: 400 },
  { name: "cloud", w: 700, h: 450 },
  { name: "grain", w: 240, h: 240 }, // high frequency: 1:1
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const { name, w, h } of jobs) {
  const svg = fs.readFileSync(`textures/${name}.svg`, "utf8");
  const data = await page.evaluate(
    async ({ svg, w, h }) => {
      const img = new Image();
      img.src = "data:image/svg+xml;base64," + btoa(svg);
      await img.decode();
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      return c.toDataURL("image/webp", 0.6);
    },
    { svg, w, h },
  );
  if (!data.startsWith("data:image/webp")) throw new Error("no WebP encoder");
  const out = `public/textures/${name}.webp`;
  fs.writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
  console.log(out, fs.statSync(out).size, "bytes");
}
await browser.close();
