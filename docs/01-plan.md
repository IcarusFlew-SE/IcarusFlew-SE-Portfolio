# 01 - Plan

## Goal

A GitHub Pages portfolio that proves engineering rigor in 30 seconds and rewards exploring: fluid, water-like interaction, 3D scroll, fast and accessible.
Content: 3-4 flagship projects. Each follows: Problem & Constraints, Architecture & Trade-offs, Interactive Proof, Measured Outcome.

## Stack

Next.js (static export) + TypeScript strict + Tailwind v4 + pnpm + Node 26 LTS. Content: gray-matter + zod + react-markdown.
Interaction (installed, used from phase 2): three, r3f, drei, lenis, gsap, motion, zustand. Roles: `04-review-notes.md`.
Quality: ESLint, Prettier, Vitest, Playwright + axe-core, Lighthouse CI. Deploy: GitHub Actions to Pages.

## Principles

1. HTML first; `/work/[slug]` and Reader Mode work without JS.
2. One content source (markdown + zod).
3. One persistent, `aria-hidden` WebGL canvas, loaded after first paint.
4. Capability tiers: 0 static, 1 CSS 3D, 2 cheap ripple, 3 full effects.
5. Accessibility and performance are acceptance criteria (WCAG 2.2, Core Web Vitals, tested on a real mid-range phone).

## Design direction

- **Concept:** node workspace as home. Hover updates a live preview; a slide-over inspector holds the case study; Reader Mode flattens it to an index.
- **Look:** OKLCH "archival paper" and "deep obsidian" themes, one accent, Instrument Serif + Geist + Geist Mono, 1px hairlines.
- **Motion:** one shared spring model. Water = pointer-trail displacement first; full fluid sim only if budget allows.
- **3D:** CSS 3D orbit for navigation, 1-2 procedural WebGL hero objects driven by scroll.
- **Loader:** 2.5 s max, skippable, once per session.

- ADDENDUM: Add an "atmosphere" layer to the persistent canvas: one procedural fog + depth-parallax node shader (scroll = camera, pointer disturbs it), inspired by mont-fort.com's continuous-scene scrolling (not copied). Used for the home intro and long case studies, with a right-edge numbered chapter marker. Tier 1 and reduced motion get a static gradient. Prototype: Atmosphere tab in the direction board. Build step: after Lenis/scroll store, before pointer-trail water (they share one shader).

## Build order and status

Content and core features come first; interaction is layered on top. What each content item is: `05-content.md`.

| #   | Phase                                                          | Status                                       |
| --- | -------------------------------------------------------------- | -------------------------------------------- |
| 0   | Scaffold + deploy pipeline (CI: lint, typecheck, test, build)  | Built locally; not yet committed or deployed |
| 1   | Tokens, content schema, home sections, `/work/[slug]` pages    | Built with placeholders                      |
| 1b  | Real content (P0), then P1 items                               | **Next** - needs owner content               |
| 2   | Canvas shell, capability tiers, reduced-motion path, JS budget | -                                            |
| 3   | Smooth scroll + shared scroll/velocity store                   | -                                            |
| 4   | Pointer-trail water                                            | -                                            |
| 5   | CSS 3D orbit nav + inspector                                   | -                                            |
| 6   | Procedural 3D hero object(s)                                   | -                                            |
| 7   | Interactive proof per project                                  | -                                            |
| 8   | Loader, Reader Mode                                            | Deferred                                     |
| 9   | Performance + accessibility pass, Lighthouse CI                | -                                            |

Rule: each phase ships working and tested on its own, with tier 0 intact, before the next starts.

## Open decisions (owner)

Which 3-4 projects and their real metrics; name and role copy; full fluid sim or not; custom domain or not.
