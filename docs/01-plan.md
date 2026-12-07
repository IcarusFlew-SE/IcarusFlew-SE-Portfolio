# 01 - Plan

What and why: [PRD.md](PRD.md). Look and motion: [DESIGN.md](DESIGN.md). This file is the build order only.

## Build order and status

Content and core features first; interaction is layered on top. Each phase ships working and tested, with the static view untouched, before the next starts.

| #   | Phase                                                                                                              | Status                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| 0   | Scaffold + deploy pipeline (CI: lint, typecheck, test, build, size, e2e)                                           | Done                                                                              |
| 1   | Tokens, content schema, static home, `/work/<name>/` pages                                                         | Done                                                                              |
| 1b  | Real content (PRD "Must have" 1-4)                                                                                 | Mostly done (see 05)                                                              |
| 2a  | View shell: static/interactive toggle, capability tiers                                                            | Done                                                                              |
| 2b  | Renaissance redesign: palettes, texture, Garamond, bands, cards, sun menu, theme toggle                            | Done 2026-11-30                                                                   |
| 2c  | Interactive view: loader, Phaethon's fall, parting clouds, lantern; JS size budget in CI                           | Done 2026-11-30                                                                   |
| 2d  | Polish pass: chapter headings, full-width static view, sentence-case labels, landing moment (DESIGN.md section 10) | Done 2026-11-30                                                                   |
| 3   | Real-phone pass (Android mid-range): fall smoothness, LCP, INP; Lighthouse CI                                      | **Next**: Lighthouse CI done 2026-12-07 (TBT warns); real-phone pass open (08 P2) |
| 4   | Owner content: third project, resume PDF, availability; optional hand-masked Phaethon                              | Owner (05)                                                                        |
| 5   | Case-study polish: chapter rail, figure-led section breaks, interactive proof per project                          | Rail + chapters done 2026-11-30; proof per project open                           |
| 6   | Optional: smooth scroll (lenis) if it measurably helps the fall; one procedural 3D object only if budgets allow    | Done 2026-11-30 (lenis + gsap + motion tier 1+, WebGL sky tier 3; see 04)         |
| 7   | Deploy fix + hosting decision                                                                                      | Done 2026-12-01: served under `/IcarusFlew-SE-Portfolio/` (04, "Hosting path")    |
| 8   | Engineering enhancements ([08](08-enhancement-plan.md))                                                            | 9 items done 2026-12-07; open: S3, S4, P5, then UX items                          |
| 9   | Visual enhancements ([09](09-visual-enhancements.md)): phases A-D                                                  | Planned 2026-12-07; waiting on owner decisions (09, end)                          |
