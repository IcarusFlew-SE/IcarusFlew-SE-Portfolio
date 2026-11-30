# 02 - Setup log

## Done

1. Scaffolded with `create-next-app` (TS, Tailwind, ESLint, App Router, `src/`, `@/*`, pnpm).
2. Runtime deps: `three @react-three/fiber @react-three/drei lenis gsap motion zustand clsx gray-matter zod`.
3. Dev deps: `@types/three @types/node@24 vitest @playwright/test @axe-core/playwright prettier prettier-plugin-tailwindcss`.
4. `next.config.ts`: `output: "export"`, `images.unoptimized`, `trailingSlash`, no `basePath`.
5. `.github/workflows/deploy.yml`: build and deploy `out/` on push to `main` (Node 24).
6. `globals.css`: default colors/radius cleared, colour tokens (now the Black Ice / Frost / Glacial Mint palette, see DESIGN.md), 2px radius, reduced-motion rule.
7. `layout.tsx`: `next/font` (Instrument Serif, Geist, Geist Mono) and an inline theme script that runs before paint.
8. `page.tsx`: server-rendered placeholder, no client JS.
9. Scripts `test`, `e2e`, `format`, `typecheck`; `.prettierrc.json`; `engines.node >=22.12`.

## Deviations from the original commands

| Change                                                                   | Reason                                                       |
| ------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Scaffolded in a temp folder, then moved                                  | `create-next-app` rejects capital letters in the folder name |
| Added `@types/node@^24`                                                  | vitest 5 peer requirement                                    |
| Removed `cacheComponents`, `partialPrefetching`                          | Server features; not usable in static export                 |
| CI Node 20 changed to 24                                                 | vitest 5 needs 22.12+                                        |
| Deleted starter SVGs in `public/`                                        | Unused                                                       |
| Removed `start` script, replaced starter README, added `.prettierignore` | Noise cleanup                                                |
| Node 25 replaced by Node 26 LTS (winget); CI on 26                       | 26 is Active LTS; winget's Node 24 was an old patch          |
| Added `react-markdown`                                                   | Render case-study bodies on the server (gray-matter can't)   |
| `typecheck` runs `next typegen` first                                    | Route types (`PageProps`) must exist before `tsc`            |
| CI runs lint, typecheck, test before build                               | Broken code never deploys                                    |
| Added `serve` (dev only) + Playwright config + axe test; e2e in CI       | Test the built `out/` exactly as Pages serves it             |
| Theme tokens use CSS `light-dark()`                                      | Dark mode works with JS off and follows OS changes live      |
| Links must be `http(s)`                                                  | Blocks `javascript:` links in content                        |

## Phase 1 files

| File                           | Purpose                                                    |
| ------------------------------ | ---------------------------------------------------------- |
| `content/profile.md`           | Name, role, about, experience, skills, contact             |
| `content/projects/*.md`        | One case study per file; file name = URL                   |
| `src/lib/content.ts`           | Reads and validates content (zod); build fails on bad data |
| `src/lib/content.test.ts`      | Schema rules + "all real content is valid" test            |
| `src/components/Markdown.tsx`  | Server-only markdown rendering                             |
| `src/app/page.tsx`             | Home page sections                                         |
| `src/app/work/[slug]/page.tsx` | Case study pages (static, unknown slugs 404)               |
| `e2e/a11y.e2e.ts`              | axe (WCAG 2.2 AA) on every page, light + dark; no-JS check |
| `playwright.config.ts`         | Serves `out/` on port 4173 and runs Chromium               |

## Verified

`lint`, `typecheck`, `test`, `build`, `e2e` all pass locally. Not run: a real GitHub Actions deploy.
