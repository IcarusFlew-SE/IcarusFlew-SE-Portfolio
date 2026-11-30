# 04 - Review notes

Open risks and how to handle them. "When" = the phase where it must be settled (see `01-plan.md`).

## Local-only files

`AGENTS.md` (written by `next dev`, points AI tools at the bundled Next.js docs), `CLAUDE.md`, `.claude/` and `.impeccable/` are the owner's AI-tooling files. They are gitignored: they stay on the owner's machine and never reach the repo.

## Decisions made

| Decision            | Result                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| Node version        | Node 26 Active LTS locally and in CI (Node 24 is maintenance-only; winget only had an old 24 patch) |
| Animation libraries | Keep all (gsap, motion, lenis, three, r3f, drei, zustand). Roles split below so they never overlap  |
| Markdown            | `react-markdown`, server-only, zero browser JS                                                      |
| Content first       | Interactive work (loader, 3D, water) waits until P0 content is real                                 |
| Reader Mode         | The static view is the Reader Mode (done in phase 2a)                                               |
| Palette             | Black Ice, Frost, Glacial Mint (DESIGN.md); light theme uses deepened mint for text                 |
| CI quality gate     | lint, typecheck, test, build, e2e (axe + no-JS) run before every deploy                             |
| Theme               | CSS `light-dark()` follows the OS with no JS; a saved choice (`localStorage.theme`) overrides it    |
| Static test server  | `serve` (dev only): Node has no built-in static server, and tests must hit the real `out/`          |

## Library roles (one job each)

| Library                  | Owns                                                         | Never used for                      |
| ------------------------ | ------------------------------------------------------------ | ----------------------------------- |
| `lenis`                  | Smooth scroll                                                | Animation                           |
| `gsap` (+ ScrollTrigger) | Scroll-driven timelines and pinned sequences                 | Hover/press micro-interactions      |
| `motion`                 | Component springs, layout and page transitions, gestures     | Scroll timelines                    |
| `zustand`                | One shared store: scroll, velocity, pointer, capability tier | Content or server data              |
| `three` + r3f + drei     | The single WebGL canvas                                      | Anything readable (text stays HTML) |

Keep one spring config (`src/lib/motion.ts`) that both gsap and motion read, so everything moves with the same feel.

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
