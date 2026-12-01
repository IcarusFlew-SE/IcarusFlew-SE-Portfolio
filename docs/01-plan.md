# 01 - Plan

What and why: [PRD.md](PRD.md). Look and motion: [DESIGN.md](DESIGN.md). This file is the build order only.

## Build order and status

Content and core features first; interaction is layered on top. Each phase ships working and tested, with the static view untouched, before the next starts.

| #   | Phase                                                                                                              | Status                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| 0   | Scaffold + deploy pipeline (CI: lint, typecheck, test, build, size, e2e)                                           | Done                                                                                   |
| 1   | Tokens, content schema, static home, `/work/<name>/` pages                                                         | Done                                                                                   |
| 1b  | Real content (PRD "Must have" 1-4)                                                                                 | Mostly done (see 05)                                                                   |
| 2a  | View shell: static/interactive toggle, capability tiers                                                            | Done                                                                                   |
| 2b  | Renaissance redesign: palettes, texture, Garamond, bands, cards, sun menu, theme toggle                            | Done 2026-11-30                                                                        |
| 2c  | Interactive view: loader, Phaethon's fall, parting clouds, lantern; JS size budget in CI                           | Done 2026-11-30                                                                        |
| 2d  | Polish pass: chapter headings, full-width static view, sentence-case labels, landing moment (DESIGN.md section 10) | Done 2026-11-30                                                                        |
| 3   | Real-phone pass (Android mid-range): fall smoothness, LCP, INP; Lighthouse CI                                      | **Next**                                                                               |
| 4   | Hand-masked Phaethon cut-out; third project; resume PDF                                                            | Owner                                                                                  |
| 5   | Case-study polish: chapter rail, figure-led section breaks, interactive proof per project                          | Rail + chapters done 2026-11-30; proof per project open                                |
| 6   | Optional: smooth scroll (lenis) if it measurably helps the fall; one procedural 3D object only if budgets allow    | Done 2026-11-30 (lenis + gsap + motion tier 1+, WebGL sky tier 3; see 04)              |
| 7   | Deploy fix (artifact name, pnpm pipeline restored) + owner domain decision                                         | Fix done 2026-12-01; served under `/IcarusFlew-SE-Portfolio/` (basePath, 08 section 0) |
| 8   | Enhancement plan: UI/UX, improvements, caching, performance, session, architecture                                 | Planned 2026-12-01, see [08](08-enhancement-plan.md)                                   |
