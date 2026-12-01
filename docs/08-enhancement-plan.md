# 08 - Enhancement plan (2026-12-01)

Plan only: nothing below is built yet. Order = section order. Every item keeps the project rules: HTML first, works with JS off, degrades by tier (0-3), WCAG 2.2 AA, 150 KiB first-load JS, theme tokens only, no invented content.

Each item lists **Tier** (lowest tier that gets it; below that the page is unchanged), **Cost** (S < 1 h, M < 1 day, L > 1 day) and **Done when** (acceptance test).

## 0. Deploy fix (done 2026-12-01)

Why the site was not live:

| #   | Cause                                                                                                                                                                                                                | Fix                                                                                                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 1   | Run 5 (`6ab12d3`): build and all checks passed, `deploy-pages` failed with _"Multiple artifacts named github-pages ... count is 2"_. A re-run of the workflow uploads a second artifact with the same name.          | Artifact named per attempt (`github-pages-<run_attempt>`), `deploy-pages` given the same `artifact_name`. |
| 2   | Run 6 (`d1d3533`) swapped to `npm ci` + `./dist`. There is no `package-lock.json` (pnpm project), so `npm ci` exits 1; and Next's static export writes `out/`, not `dist/`. It also dropped every quality gate.      | Restored the pnpm pipeline (lint, typecheck, test, build, size, e2e), path `out`.                         |
| 3   | The repo was renamed `IcarusFlew-SE.github.io` -> `IcarusFlew-SE-Portfolio`, so it is no longer the user site. `icarusflew-se.github.io` now 404s; the project URL redirects to the custom domain `icarus-flew.com`. | **Owner decision**, see below.                                                                            |
| 4   | `icarus-flew.com` DNS points at Cloudflare, which 301s to `icarusflew.ai` (a different site). Even a good deploy would not be visible there.                                                                         | **Owner decision**, see below.                                                                            |

Verified locally 2026-12-01: `pnpm install --frozen-lockfile`, lint, typecheck, test (31), build, size (all in budget), e2e (24/24) pass on Node 26 / pnpm 12.23.0.

**Owner decision: which URL serves the site.** The code assumes the site lives at a domain root (no `basePath`; the loader's head script checks `location.pathname === "/"`).

- **A (recommended): keep `icarus-flew.com`.** In Cloudflare, remove the redirect rule to `icarusflew.ai`; point the apex at GitHub Pages (`A` 185.199.108-111.153, `www` CNAME `icarusflew-se.github.io`), proxy off until GitHub issues the certificate; tick "Enforce HTTPS". `metadataBase` set to `https://icarus-flew.com` (chosen 2026-12-01).
- **B: no custom domain.** Rename the repo back to `IcarusFlew-SE.github.io` and remove the custom domain in Settings -> Pages. No code change; `metadataBase` is already right.
- Not recommended: serve from `/IcarusFlew-SE-Portfolio/`. Needs `basePath`, a base-aware loader check and every absolute `/art`, `/work` path reviewed.

Also check once: Settings -> Pages -> Source = **GitHub Actions**.

## 1. UI/UX additions (interactivity, intuition, uniqueness)

Ranked by value per cost. All fit the Phaethon story and DESIGN.md; none adds a nav item.

| #   | Item                                                                                                                                                                                                                                            | Tier | Cost | Done when                                                                                          |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---- | -------------------------------------------------------------------------------------------------- |
| U1  | **Next chapter** footer on each case study: the next project's eyebrow, title, thumbnail; last one links back to Work. Plain `<a>`.                                                                                                             | 0    | S    | Every case study ends with a working link, JS off; axe clean                                       |
| U2  | **Card -> case study morph**: React `<ViewTransition>` (supported in this Next, see `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`) names the card thumbnail and title so they fly into the case-study header.              | 2    | M    | Morph in Chromium/Safari; instant elsewhere and under reduced motion; no CLS                       |
| U3  | **Day-to-night theme change**: the theme toggle reveals the new palette as a circle growing from the button (View Transitions + `clip-path`).                                                                                                   | 1    | S    | Reduced motion and unsupported browsers switch instantly; focus stays on the toggle                |
| U4  | **Chapter deep links**: each `ChapterHeading` gets a "Copy link to this chapter" affordance (hover/focus reveal, 44px target, live "Copied" via existing `CopyEmail` pattern).                                                                  | 0/1  | S    | `#problem` etc. load at the right chapter with JS off; copy works with keyboard                    |
| U5  | **Chapter rail progress**: the rail item fills as its chapter is read, with CSS scroll-driven animation (`animation-timeline: view()`), zero JS.                                                                                                | 1    | S    | Fill tracks scroll in Chromium; rail unchanged where unsupported                                   |
| U6  | **Constellation (session progress)**: each chapter you reach lights a star in the footer emblem; all lit = a one-line inscription. Stored in `sessionStorage`; purely decorative, `aria-hidden`, text equivalent "3 of 4 chapters read" for SR. | 1    | M    | Resets per session; never blocks content; no layout shift                                          |
| U7  | **Sinopia under the fresco** (light theme): the lantern reveals the red-ochre underdrawing beneath the plaster texture (CSS mask at pointer vars the lantern already sets). Dark theme keeps the current lantern.                               | 2    | M    | Fine pointer only; no reveal on touch or reduced motion; CSS < +1 KiB                              |
| U8  | **Keyboard shortcuts sheet** (`?`): `t` theme, `m` view, `g w` Work, `Esc` close. Dialog with focus trap, listed in the sun menu.                                                                                                               | 1    | M    | Shortcuts never fire inside inputs; announced dialog; all actions also reachable without shortcuts |
| U9  | **Interactive proof per project** (PRD "Later"): a server-rendered SVG architecture diagram; focusing/hovering a box highlights its trade-off row. Content from the project markdown, not hard-coded.                                           | 0/1  | L    | Diagram readable as a list with JS off; keyboard can walk every node; content schema validated     |

Skipped on purpose: command palette (4-item site, U8 covers it), sound, cursor replacement, page-wide WebGL (one canvas rule).

## 2. Improvements to what exists

| #   | Item                                                                                                                                                                                                                                          | Cost  | Done when                                                           |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------- |
| I1  | **Prefetch 404s** (04 known issue): every card prefetch requests a `__next.work.$d$slug.__PAGE__.txt` that the export writes elsewhere, so client navigation silently falls back to full loads. Fix or set `prefetch={false}` and rely on P3. | S     | No 404 in the console on home; e2e asserts zero failed requests     |
| I2  | **Storage keys in one place**: `"theme"`, `"mode"`, `"loaded"` are string literals in the head script, `ThemeToggle`, `experience.ts`, `Loader`. Export them from one module and build the head script from it.                               | S     | One definition; test that head script and modules use the same keys |
| I3  | **`sitemap.xml` + `robots.txt`** via `src/app/sitemap.ts` / `robots.ts` (`dynamic = "force-static"`), URLs from `content.ts`.                                                                                                                 | S     | Files in `out/`; listed URLs all 200 in e2e                         |
| I4  | **`metadataBase`** matches the chosen domain (section 0).                                                                                                                                                                                     | S     | OG card URLs resolve on the live site                               |
| I5  | **Sky chunk 238 KiB -> raw WebGL (~3 KiB)**, already proposed in 04. r3f only renders one plane.                                                                                                                                              | M     | Same look; `pnpm size` budget for Sky lowered to 12 KiB             |
| I6  | Owner content: third project, resume PDF, hand-masked Phaethon (phase 4).                                                                                                                                                                     | Owner | -                                                                   |

## 3. Caching

GitHub Pages sends `Cache-Control: max-age=600` for every file and cannot be configured. Next already content-hashes `/_next/static/*`, so the gap is only "how long a browser keeps them".

| #   | Item                                                                                                                                                                                                                                                                                                                     | Cost | Done when                                                                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | **If option A (Cloudflare in front):** Cache Rule `/_next/static/*` and `/art/*` -> edge + browser TTL 1 year, immutable; HTML -> respect origin (10 min). Free, no code.                                                                                                                                                | S    | `curl -I` shows `max-age=31536000, immutable` on a hashed chunk                                                                              |
| C2  | **Service worker** (`public/sw.js`, generated list from `out/` by a post-build script): precache hashed JS/CSS/fonts + hero image; HTML network-first with cached fallback; offline page = the static view. Versioned by build ID; old caches deleted on activate; a `sw.js` that unregisters itself is the kill switch. | M    | Second visit loads with 0 network bytes for static assets; offline shows the home page; new deploy picked up on next load; e2e covers update |
| C3  | `fetchpriority="high"` + `<link rel="preload">` for the hero AVIF only (it is the LCP image).                                                                                                                                                                                                                            | S    | LCP image request starts before CSS finishes in the trace                                                                                    |

Do C1 first; C2 only if repeat-visit numbers (P1) show a need. A service worker is the riskiest item here: a bad one pins old HTML, hence the kill switch and update test.

## 4. Performance

| #   | Item                                                                                                                                                           | Cost | Done when                                                                          |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---------------------------------------------------------------------------------- |
| P1  | **Lighthouse CI** in the workflow against `out/` (mobile preset), assertions: LCP < 2.5 s, CLS < 0.05, TBT < 200 ms, a11y = 100. This is phase 3's gate.       | S    | Workflow fails on regression; report stored as artifact                            |
| P2  | **Real-phone pass** (phase 3): one mid-range Android, interactive view, log FPS during the fall, INP of toggles, in `docs/`.                                   | M    | Numbers recorded with device + date                                                |
| P3  | **Speculation rules** (`<script type="speculationrules">`, prerender `/work/*` on hover/moderate eagerness). Works on static hosting; ignored by non-Chromium. | S    | Case study opens instantly from a card in Chrome                                   |
| P4  | `content-visibility: auto` + `contain-intrinsic-size` on below-fold sections (About, Contact, case-study chapters).                                            | S    | Lower style/layout time on home; no scrollbar jump; Ctrl+F still finds hidden text |
| P5  | Cache pnpm store and Playwright browsers in CI (`actions/cache` keyed on lockfile / Playwright version).                                                       | S    | Second CI run is noticeably faster                                                 |

## 5. Session handling

The site has no accounts, cookies or analytics, so "session" = what the browser remembers. Keep it that way (no consent banner needed).

| Key (proposed, I2)   | Store            | Holds                            | Lifetime      |
| -------------------- | ---------------- | -------------------------------- | ------------- |
| `theme`              | `localStorage`   | `light` / `dark` (absent = auto) | Until changed |
| `mode`               | `localStorage`   | `static` / `dynamic`             | Until changed |
| `loaded`             | `sessionStorage` | Loader already shown             | Tab session   |
| `chapters` (U6, new) | `sessionStorage` | Chapter ids reached              | Tab session   |

| #   | Item                                                                                                                                                                 | Cost | Done when                                                        |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---------------------------------------------------------------- |
| S1  | **Cross-tab sync**: listen to the `storage` event so changing theme or view in one tab updates the others.                                                           | S    | e2e with two pages                                               |
| S2  | **Scroll restoration with Lenis**: Back from a case study returns to the same card (Lenis must not fight `history.scrollRestoration`).                               | S    | e2e: open card, go back, card in view                            |
| S3  | **Storage failure path**: every read/write already sits in `try`; add a test that the page renders and toggles still work when storage throws (Safari private mode). | S    | Unit test with a throwing `localStorage`                         |
| S4  | `?mode=` is applied and saved, then removed from the URL with `history.replaceState`, so a shared link does not keep forcing a view.                                 | S    | Reload after `?mode=static` shows a clean URL and the saved view |

## 6. System architecture

Current shape (06-architecture.md) is right for the site: build-time MVC, server components, small client islands, one lazy effects layer. Changes are about keeping it honest as it grows.

```
content/*.md -> lib/content.ts (zod) -> app/** (server) -> out/  -> CI gates -> Pages (+ Cloudflare cache, C1)
                                          |                    \-> scripts/postbuild.mjs (sitemap check, SW list: C2)
                                          +-> client islands: toggles, menu, loader, copy
                                          +-> experience/ (lazy, by tier): Effects (1+), enhance (1+), Sky (3)
lib/storage.ts (I2) <- head script, ThemeToggle, experience.ts, Loader, Constellation (U6)
```

| #   | Item                                                                                                                                                          | Cost     | Why                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------- |
| A1  | **Split CI**: `verify` job runs on every PR and push; `deploy` only on `main`. Add `pull_request` trigger.                                                    | S        | A broken change (like run 6) is caught before it reaches `main` |
| A2  | **Tier registry**: one table in `experience.ts` mapping tier -> chunks to load, used by `ExperienceRoot`. Today the tier checks are spread across components. | S        | One place to see and test what each tier gets                   |
| A3  | **Content schema for new fields** (U1 order, U9 diagram nodes) lives in `content.ts` with tests, like every other field.                                      | per item | Rule 2: one content source                                      |
| A4  | **Decision log**: each accepted item above gets a row in 04 "Decisions made" when built; status moves in 01.                                                  | -        | Keeps docs the source of truth                                  |

## Suggested order

1. Section 0 owner decision, then I4, A1, P5 (deploy is reliable and fast).
2. I1, I2, I3, S3, S4 (correctness, small).
3. U1, U4, U3, U5 (cheap, visible UX wins).
4. P1, P2, C1, P3 (measure, then cache and prefetch).
5. U2, U6, U7, I5 (signature interactions, Sky slimming).
6. U8, S1, S2, C2, U9 (only if 1-5 leave room and numbers justify them).
