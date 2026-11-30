# 04 - Review notes

Open risks and how to handle them. "When" = the phase where it must be settled (see `01-plan.md`).

## Local-only files

`AGENTS.md` (written by `next dev`, points AI tools at the bundled Next.js docs), `CLAUDE.md`, `.claude/` and `.impeccable/` are the owner's AI-tooling files. They are gitignored: they stay on the owner's machine and never reach the repo.

## Decisions made

| Decision            | Result                                                                                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node version        | Node 26 Active LTS locally and in CI (Node 24 is maintenance-only; winget only had an old 24 patch)                                                                                                           |
| Animation libraries | Installed, roles split below. The 2026-11-30 effects use none of them: the fall is one rAF + `fallPose()` (1.5 KiB chunk vs ~30-70 KiB for gsap/motion). Add one only when it earns its weight in `pnpm size` |
| Markdown            | `react-markdown`, server-only, zero browser JS                                                                                                                                                                |
| Content first       | Interactive work (loader, 3D, water) waits until P0 content is real                                                                                                                                           |
| Reader Mode         | The static view is the Reader Mode (done in phase 2a)                                                                                                                                                         |
| Visual direction    | 2026-11-30: Renaissance redesign around the handle (Icarus / Phaethon). Replaces the Glacier palette and the node-graph workspace (owner's call after three prototype rounds)                                 |
| Palette             | Florentine fresco (light) / Venetian chiaroscuro (dark), DESIGN.md section 2; every text pair AA                                                                                                              |
| Display font        | Cormorant Garamond (next/font, self-hosted); Instrument Serif removed                                                                                                                                         |
| Hero figure         | Goltzius, _Phaeton_ (1588), The Met CC0. Chosen over the matching Icarus plate: seen from behind, suits a recruiter-facing page. One ink image; dark theme flips it with a CSS filter                         |
| Sun menu            | Native `<details>` so it opens without JS; `MenuEnhancer` adds Esc, focus return, auto-close                                                                                                                  |
| Loader              | Home only, first visit per session, interactive view only, max 2.5 s, skippable; decided before paint; CSS removes it after 3.2 s if JS fails                                                                 |
| Size budget         | `pnpm size` in CI (scripts/check-size.mjs). Baseline 2026-11-30: first-load JS 139.1 KiB gzip (budget 150), CSS 8.5 (16), HTML 10.1 (16), effects 1.5 (6), hero AVIF 18.2 (24)                                |
| CI quality gate     | lint, typecheck, test, build, size, e2e (axe + no-JS) run before every deploy                                                                                                                                 |
| Section titles      | 2026-11-30 polish: gilt bands replaced by `ChapterHeading` (numeral, double rule, title); see DESIGN.md section 10                                                                                            |
| Fall strip          | Reserved only in the interactive view (`html.fall-room`, set before paint, removed at once on switching to static); static view is full width                                                                 |
| Labels              | Sentence-case Geist; Geist Mono only for aligned digits                                                                                                                                                       |
| Theme               | CSS `light-dark()` follows the OS with no JS; a saved choice (`localStorage.theme`) overrides it                                                                                                              |
| Static test server  | `serve` (dev only): Node has no built-in static server, and tests must hit the real `out/`                                                                                                                    |

## Library roles (one job each)

| Library                  | Owns                                                         | Never used for                      |
| ------------------------ | ------------------------------------------------------------ | ----------------------------------- |
| `lenis`                  | Smooth scroll                                                | Animation                           |
| `gsap` (+ ScrollTrigger) | Scroll-driven timelines and pinned sequences                 | Hover/press micro-interactions      |
| `motion`                 | Component springs, layout and page transitions, gestures     | Scroll timelines                    |
| `zustand`                | One shared store: scroll, velocity, pointer, capability tier | Content or server data              |
| `three` + r3f + drei     | The single WebGL canvas                                      | Anything readable (text stays HTML) |

Keep one spring config (`src/lib/motion.ts`) that both gsap and motion read, so everything moves with the same feel.

### Where each one is wired in (2026-11-30)

All interactive view only, after first paint; none load in the static view or under reduced motion.

| Chunk                            | Tier | Libraries                           | What the visitor gets                                                                                                                                                                                                            |
| -------------------------------- | ---- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `experience/Effects` (1.9 KiB)   | 1+   | none (zustand via store)            | Fall, parting clouds, lantern, altimeter hanging from the sun                                                                                                                                                                    |
| `experience/enhance.ts` (73 KiB) | 1+   | lenis, gsap + ScrollTrigger, motion | Smooth wheel scroll (one loop: gsap ticker drives lenis), hero layers drift apart, band stars turn, card image parallax, scroll speed winds the sun's rays; cards tilt and the hero button leans toward a fine pointer (springs) |
| `experience/Sky.tsx` (238 KiB)   | 3    | three, r3f, drei                    | The roundel's sky as one shader: drifting clouds part with scroll, sun glare follows the pointer; paused off-screen, falls back to the CSS sky on WebGL failure or low FPS (`PerformanceMonitor`)                                |

Why each is justified: lenis makes the scroll-driven fall glide instead of stepping per wheel notch; gsap's ScrollTrigger scrubs several scenes from one ticker; motion's springs keep velocity when interrupted (pointer tilt); r3f is the project's single-canvas rule. The sky is the costly one: three.js is imported whole by r3f. A raw WebGL shader would be about 3 KiB; switch to that if the r3f canvas never grows beyond this one plane.
Lenis's `anchors` option is off on purpose: it scrolls without cancelling the browser's jump, and native anchors also move keyboard focus correctly.

## Risks

| #   | Risk                                              | Action                                                                    | Why                                                         | When     |
| --- | ------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------- | -------- |
| 1   | Inspector needs URL state, but there is no server | `/work/[slug]` is the real page; the inspector is an add-on that shows it | Every case study stays shareable and works without JS       | Phase 5  |
| 3   | `save-data` API missing in Safari/Firefox         | Start at tier 0; upgrade only after checks pass                           | A failed check can only make the site simpler, never broken | Phase 2  |
| 4   | Canvas must persist across pages                  | Mount it once in the root layout                                          | Layouts stay mounted on navigation; pages do not            | Phase 2  |
| 5   | No performance gate                               | JS size budget in CI from phase 2; Lighthouse CI before launch            | A heavy import is cheap to catch early                      | Phase 2  |
| 6   | Smooth scroll can break keyboard, anchors, Ctrl+F | No Lenis at tier 0 or reduced motion; test Tab and `#links`               | Accessibility must not depend on effects                    | Phase 3  |
| 7   | Bundle weight from 7 effect libraries             | Load each only inside the component that uses it, via `next/dynamic`      | Visitors on tier 0 should download none of them             | Phase 2+ |
| 8   | Real-phone testing                                | Pick one mid-range Android phone; log results in `docs/`                  | Desktop throttling hides GPU and heat limits                | Phase 2  |
| 9   | Fluid sim cost                                    | Pointer-trail water first; sim only if budgets pass                       | Highest cost and risk item                                  | Phase 4  |
| 10  | Unverifiable metrics                              | Schema requires a `source` for every metric                               | An unprovable number hurts trust more than none             | Content  |

## Codebase cleanup done

Removed `start` script (no server in static export), replaced the starter README, added `.prettierignore`, formatted everything once so later diffs stay clean.

## Known issues (2026-11-30)

| Issue                                                                                                                                             | Effect                                                                                                     | Action                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Next 16 static export: link prefetch requests `/work/<slug>/__next.work.$d$slug.__PAGE__.txt`, which the export writes as a nested folder instead | One 404 in the console per prefetched card; navigation falls back to a normal page load, so nothing breaks | Recheck after the next Next.js upgrade; if it persists, `prefetch={false}` on the cards |
| Phaethon cut-out traced in code                                                                                                                   | Slightly rough edges around hands and hair at large sizes                                                  | Hand-masked replacement, same file names (05-content.md)                                |
| Fall smoothness not yet measured on a real phone                                                                                                  | Desktop is smooth; low-end GPUs unknown                                                                    | Phase 3 real-phone pass                                                                 |
