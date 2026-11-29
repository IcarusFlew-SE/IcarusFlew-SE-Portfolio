# 02 - Setup log

## Done

1. Scaffolded with `create-next-app` (TS, Tailwind, ESLint, App Router, `src/`, `@/*`, pnpm).
2. Runtime deps: `three @react-three/fiber @react-three/drei lenis gsap motion zustand clsx gray-matter zod`.
3. Dev deps: `@types/three @types/node@24 vitest @playwright/test @axe-core/playwright prettier prettier-plugin-tailwindcss`.
4. `next.config.ts`: `output: "export"`, `images.unoptimized`, `trailingSlash`, no `basePath`.
5. `.github/workflows/deploy.yml`: build and deploy `out/` on push to `main` (Node 24).
6. `globals.css`: default colors/radius cleared, OKLCH tokens (light + `[data-theme="dark"]`), 2px radius, reduced-motion rule.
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
| Removed `start` script, replaced starter README, added `.prettierignore` | Noise cleanup (review notes C1-C3)                           |

## Verified

`lint`, `typecheck`, `build` (creates `out/index.html`) and `dev` (HTTP 200) pass.
Not run: tests (none yet), Playwright browsers, a real deploy.
