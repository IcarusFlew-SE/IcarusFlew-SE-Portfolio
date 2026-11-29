# 04 - Review notes

Each item: the problem in one line, what to do, and why. "Decide at" = the build step where it must be settled.

## AGENTS.md

**What:** Next.js writes this file when you run `next dev`. It tells AI agents to read the docs bundled in `node_modules/next/dist/docs/`, because this Next.js is newer than their training.
**Action:** keep it and commit it. Never hand-edit it. `CLAUDE.md` already imports it.
**Why:** deleting it does nothing; `next dev` writes it back. It costs no runtime and prevents agents from using old Next.js APIs.

## Technical issues

| #   | Issue                                                      | Recommended action                                                                              | Why (plain English)                                                                                                                                  | Decide at |
| --- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 1   | Three animation libraries (gsap, motion, lenis)            | Keep `motion` for springs and `lenis` for smooth scroll. Remove `gsap`.                         | The plan wants one spring model. Two animation engines means two mental models and a bigger bundle.                                                  | 3         |
| 2   | No markdown renderer                                       | Use `react-markdown` in server components only.                                                 | `gray-matter` only reads the header of a file, not the body. Rendering on the server adds zero browser JS. MDX is more power than case studies need. | 1         |
| 3   | Inspector needs URL state, but there is no server          | Make `/work/[slug]` the real page. The inspector is a client add-on that links to it.           | Every case study gets a shareable URL that works without JS. The slide-over just becomes a nicer way to show the same page.                          | 5         |
| 4   | Reader Mode must work without JS                           | Make the home page's no-JS version _be_ Reader Mode (see S1).                                   | One page to build and test instead of two.                                                                                                           | 1         |
| 5   | `save-data` check is missing in Safari/Firefox             | Start every visitor at tier 0. Upgrade only after checks pass. Missing API = do not upgrade.    | Safe by default: a failed check can only make the site simpler, never broken.                                                                        | 2         |
| 6   | Canvas must persist across pages                           | Mount it once in the root layout.                                                               | Layouts stay mounted when you navigate; pages do not.                                                                                                | 2         |
| 7   | No performance gate                                        | Add a size budget now (fail CI if JS grows past a limit). Add Lighthouse CI at step 9.          | Catching a heavy import on day 10 is cheap; finding it on day 60 is not.                                                                             | 2         |
| 8   | Smooth scroll can break keyboard, anchors and find-in-page | Do not start Lenis at tier 0 or under reduced motion. Test Tab, `#anchor` links and Ctrl+F.     | Smooth scroll takes over the native scroll. Accessibility must not depend on it.                                                                     | 3         |
| 9   | Real-phone testing                                         | Pick one mid-range Android phone now. Record results in `docs/`.                                | Desktop DevTools throttling hides real GPU and thermal limits.                                                                                       | 2         |
| 10  | Unverifiable metrics                                       | Every number in a case study needs a source note (commit, report or screenshot) kept privately. | An invented or unprovable metric hurts trust more than having no number.                                                                             | 7         |
| 11  | Local Node 25 is not LTS                                   | Install Node 24 LTS locally to match CI.                                                        | Same version locally and in CI avoids "works on my machine" bugs.                                                                                    | Now       |
| 12  | Git author differs from the owner's name                   | Set `git config user.name` before the first commit.                                             | Commit history is permanent once pushed.                                                                                                             | Now       |

## Simplify the codebase (noise)

| #   | Action                                                                                                     | Status   | Why                                                                                                                     |
| --- | ---------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| C1  | Remove the `start` script                                                                                  | Done     | `next start` runs a server; a static export has none. It would only confuse.                                            |
| C2  | Replace the starter README                                                                                 | Done     | It described the template, not this project.                                                                            |
| C3  | Add `.prettierignore` (lockfile, build output)                                                             | Done     | `pnpm format` should not rewrite generated files.                                                                       |
| C4  | Uninstall `three`, `@react-three/*`, `@types/three`, `lenis`, `motion`, `zustand`, `gsap` until their step | Proposed | Unused packages slow installs, create update noise and make early decisions for you. Reinstalling later is one command. |
| C5  | Remove `gsap` permanently                                                                                  | Proposed | See issue 1.                                                                                                            |

Kept on purpose: `clsx`, `gray-matter`, `zod` (needed at step 1), vitest/Playwright/axe (tests start at step 1), the scaffold's ESLint and TypeScript configs (standard, no noise).

## Cut scope (the plan)

The UI is ambitious. These cuts keep the design goal and remove extra work.

| #   | Cut                                                                                                | Why                                                                                                        |
| --- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| S1  | **Reader Mode = the tier 0 home page.** No separate route or toggle.                               | The HTML-first page already is a flat index. Building it twice doubles the work.                           |
| S2  | **Three tiers, not four:** static, light (CSS 3D + cheap ripple), full.                            | Each tier is a separate path to build and test. Tier 1 and 2 differ too little to justify their own path.  |
| S3  | **One navigation idea.** Choose the node workspace _or_ the CSS 3D orbit, not both.                | Two ways to browse the same 3-4 projects confuses visitors and doubles interaction and accessibility work. |
| S4  | **One WebGL hero object**, not "one or two".                                                       | Ship one well. A second can come after launch.                                                             |
| S5  | **Drop the loader (step 8)**, or make it post-launch.                                              | A static site should paint instantly. A loader delays the "30-second proof" and can hurt LCP.              |
| S6  | **Fluid sim is out of v1.** Pointer-trail water only.                                              | Highest cost and risk. Add it only if step 9 budgets still pass with room to spare.                        |
| S7  | **Interactive proof (step 7) is optional per project.** Ship a strong diagram or screenshot first. | One real demo beats four half-built ones.                                                                  |

If S1-S7 are accepted, update `01-plan.md` and `CLAUDE.md` rule 5.
