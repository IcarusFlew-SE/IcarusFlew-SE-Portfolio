// Lays out out/ the way GitHub Pages serves a project site: pages under BASE_PATH, 404.html at the root.
import fs from "node:fs";
import { BASE_PATH } from "../src/lib/basePath.ts";

const site = ".e2e-site";
fs.rmSync(site, { recursive: true, force: true });
fs.cpSync("out", site + BASE_PATH, { recursive: true });
fs.copyFileSync("out/404.html", `${site}/404.html`);
