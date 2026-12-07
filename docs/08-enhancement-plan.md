# 08 - Engineering enhancement plan

Open items only. Visual ideas live in [09-visual-enhancements.md](09-visual-enhancements.md); decisions already made live in [04-review-notes.md](04-review-notes.md).

Each item keeps the project rules: HTML first, works with JS off, degrades by tier, WCAG 2.2 AA, 150 KiB first-load JS, theme tokens only. Cost: S < 1 h, M < 1 day, L > 1 day.

**Done 2026-12-01 to 2026-12-07:** deploy fix + base path; I1 prefetch 404s; I2 storage keys; I3 sitemap; I4 `metadataBase`; I5 raw-WebGL sky; U1 next case study; P1 Lighthouse CI (TBT warns); A1 PR verify job. The card-to-case-study morph (U2) moved to 09, item 10.

## UX

| #   | Item                                                                                                                                                   | Tier | Cost | Done when                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | ---- | ----------------------------------------------------------------- |
| U3  | Day-to-night theme change: the new palette grows as a circle from the theme button (View Transitions + `clip-path`)                                    | 1    | S    | Instant under reduced motion; focus stays on the toggle           |
| U4  | Chapter deep links: "Copy link to this chapter" on each `ChapterHeading` (reuse the `CopyEmail` pattern)                                               | 0/1  | S    | `#problem` loads at the chapter with JS off; keyboard copy works  |
| U5  | Chapter rail fills as its chapter is read (CSS `animation-timeline: view()`, no JS)                                                                    | 1    | S    | Rail unchanged where unsupported                                  |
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
| P5  | Cache the pnpm store and Playwright browsers in CI                                                                                                     | S    | Second CI run noticeably faster                                     |
| C2  | Service worker: precache hashed assets, HTML network-first, build-ID versioned, self-unregistering kill switch. Only if P2 shows repeat visits need it | M    | Offline shows the home page; a new deploy is picked up on next load |

## Browser state

No accounts, cookies or analytics: "session" is what the browser remembers. Keys: `src/lib/storage.ts`.

| #   | Item                                                                                               | Cost | Done when                                     |
| --- | -------------------------------------------------------------------------------------------------- | ---- | --------------------------------------------- |
| S1  | Cross-tab sync via the `storage` event (theme, motion)                                             | S    | e2e with two pages                            |
| S2  | Back from a case study returns to the same card (Lenis must not fight `history.scrollRestoration`) | S    | e2e: open card, go back, card in view         |
| S3  | Test that the page and toggles work when storage throws (Safari private mode)                      | S    | Unit test with a throwing `localStorage`      |
| S4  | `?mode=` is saved, then removed from the URL (`history.replaceState`)                              | S    | Reload after `?mode=static` shows a clean URL |

## Architecture

| #   | Item                                                                                         | Cost     | Why                                 |
| --- | -------------------------------------------------------------------------------------------- | -------- | ----------------------------------- |
| A2  | Tier registry: one table in `experience.ts` mapping tier -> chunks, used by `ExperienceRoot` | S        | One place to see and test each tier |
| A3  | New content fields (U9 diagram nodes, 09 proof video) go in `content.ts` with tests          | per item | One content source                  |

## Suggested order

1. S3, S4, P5 (small correctness and CI speed).
2. P2 real-phone pass (phase 3 gate).
3. U4, U5, U3 (cheap UX wins), then 09 phase A.
4. P3, P4, then U6, U7, U8, U9, C2 only if the numbers justify them.
