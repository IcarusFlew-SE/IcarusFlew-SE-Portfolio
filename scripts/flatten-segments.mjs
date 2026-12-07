// Next 16 static export writes per-segment prefetch files as nested folders
// (work/ica/__next.work/$d$slug/__PAGE__.txt), but the client requests a flat name
// (work/ica/__next.work.$d$slug.__PAGE__.txt). Without a copy at the flat name every card
// prefetch 404s and navigation falls back to a full page load. Runs after `next build`.
// shortcut: copies rather than fixes the export, drop it once Next writes flat names itself.
import fs from "node:fs";
import path from "node:path";

let copied = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (!e.isDirectory()) continue;
    if (e.name.startsWith("__next.")) flatten(p, dir, e.name);
    else walk(p);
  }
}
// Every file under <page>/__next.a/b/c.txt is copied to <page>/__next.a.b.c.txt.
function flatten(dir, pageDir, prefix) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const name = `${prefix}.${e.name}`;
    if (e.isDirectory()) flatten(p, pageDir, name);
    else {
      fs.copyFileSync(p, path.join(pageDir, name));
      copied++;
    }
  }
}

walk(path.resolve("out"));
console.log(
  `flatten-segments: ${copied} prefetch file(s) copied to flat names`,
);
