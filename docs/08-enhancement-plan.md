# 08 - Engineering enhancement plan

Open items only. Visual ideas live in [09-visual-enhancements.md](09-visual-enhancements.md); decisions already made live in [04-review-notes.md](04-review-notes.md).

Each item keeps the project rules: HTML first, works with JS off, degrades by tier, WCAG 2.2 AA, 150 KiB first-load JS, theme tokens only. Cost: S < 1 h, M < 1 day, L > 1 day.

**Done 2026-12-01 to 2026-12-07:** deploy fix + base path; I1 prefetch 404s; I2 storage keys; I3 sitemap; I4 `metadataBase`; I5 raw-WebGL sky; U1 next case study; P1 Lighthouse CI (TBT warns); A1 PR verify job. The card-to-case-study morph (U2) moved to 09, item 10.

**Done 2026-12-07 (second pass):** S3 storage-throws e2e; S4 `?mode=` saved then stripped; P5 Playwright browser cache in CI; U3 theme circle (View Transitions); U4 chapter "#" copy links; U5 rail fills as read; email chip (address scrambled out of HTML/RSC, flips in on click); third-project draft slot; CI permissions scoped to the deploy job; dev-tool security overrides.

**Performance fix 2026-12-07** (Lighthouse mobile, home TBT 10.3 s -> ~4-5 s, case study 670 -> ~300 ms; CLS spike 0.073 -> 0.009):

1. `initExperience` created a throwaway WebGL2 context to detect the GPU: 1.2-1.7 s of main thread inside hydration on software GL. Now an API-presence check; `Sky` checks the renderer on its own context and starts only on the first scroll/pointer/touch/key.
2. The paper, grain and cloud textures were SVG `feTurbulence`, re-rasterised on the CPU at every paint. Baked to WebP (`scripts/bake-textures.mjs`, sources in `textures/`).
3. Theme/motion toggles appear after hydration and wrapped the header at 412 px, shifting `<main>`. Their row is now reserved below `sm`.
   What remains on home is one ~1 s compositor teardown on headless software GL that no single layer explains; P2 decides whether it exists on a real phone.

## UX

| #   | Item                                                                                                                                                   | Tier | Cost | Done when                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | ---- | ----------------------------------------------------------------- |
| U6  | Constellation: each chapter reached lights a star in the footer emblem (`sessionStorage.chapters`); text equivalent "3 of 4 chapters read"             | 1    | M    | No layout shift; resets per session                               |
| U7  | Sinopia under the fresco (light theme): the lantern reveals a red-ochre underdrawing (CSS mask at the lantern's pointer vars)                          | 2    | M    | Fine pointer only; CSS under +1 KiB                               |
| U8  | Keyboard shortcuts sheet (`?`): `t` theme, `m` motion, `g w` Work; dialog with focus trap                                                              | 1    | M    | Never fires inside inputs; every action also reachable without it |
| U9  | Interactive proof per project: server-rendered SVG architecture diagram; focus a box to highlight its trade-off row. Content from the project markdown | 0/1  | L    | Readable as a list with JS off; keyboard walks every node         |

Skipped on purpose: command palette (4-item site), sound, custom cursor, page-wide WebGL.

## Performance and caching

GitHub Pages sends `Cache-Control: max-age=600` and cannot be configured; `/_next/static/*` is already content-hashed.

| #   | Item                                                                                                                                                   | Cost | Done when                                                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | ------------------------------------------------------------------- |
| P2  | Real-phone pass (phase 3): one mid-range Android, interactive view; log fall FPS, LCP, INP of the toggles with device + date in `docs/`                | M    | Numbers recorded; Lighthouse TBT turned from warn to error          |
| P3  | Speculation rules: prerender `/work/*` on hover (`<script type="speculationrules">`; ignored outside Chromium)                                         | S    | A case study opens instantly from a card in Chrome                  |
| P4  | `content-visibility: auto` + `contain-intrinsic-size` on below-fold sections                                                                           | S    | Less style/layout time; no scrollbar jump; Ctrl+F still works       |
| C2  | Service worker: precache hashed assets, HTML network-first, build-ID versioned, self-unregistering kill switch. Only if P2 shows repeat visits need it | M    | Offline shows the home page; a new deploy is picked up on next load |

## Browser state

No accounts, cookies or analytics: "session" is what the browser remembers. Keys: `src/lib/storage.ts`.

| #   | Item                                                                                               | Cost | Done when                             |
| --- | -------------------------------------------------------------------------------------------------- | ---- | ------------------------------------- |
| S1  | Cross-tab sync via the `storage` event (theme, motion)                                             | S    | e2e with two pages                    |
| S2  | Back from a case study returns to the same card (Lenis must not fight `history.scrollRestoration`) | S    | e2e: open card, go back, card in view |

## Architecture

| #   | Item                                                                                         | Cost     | Why                                 |
| --- | -------------------------------------------------------------------------------------------- | -------- | ----------------------------------- |
| A2  | Tier registry: one table in `experience.ts` mapping tier -> chunks, used by `ExperienceRoot` | S        | One place to see and test each tier |
| A3  | New content fields (U9 diagram nodes, 09 proof video) go in `content.ts` with tests          | per item | One content source                  |

## Suggested order

1. P2 real-phone pass (phase 3 gate), then set a real TBT budget.
2. 09 phases B and C.
3. P3, P4, then U6, U7, U8, U9, C2 only if the numbers justify them.
