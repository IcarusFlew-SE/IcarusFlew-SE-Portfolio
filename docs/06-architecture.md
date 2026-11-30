# 06 - Architecture

How the site is built, in Model-View-Controller terms. Static site: everything below runs at **build time** unless marked _browser_.

```
content/*.md  ->  src/lib/content.ts  ->  src/app/**/page.tsx  ->  out/*.html
  (Model)          (validate + load)        (View, server components)
                   (Controller)
                                           + small client islands (browser):
                                             toggles, menu enhancer, copy button, loader,
                                             and the lazy Effects chunk (interactive view only)
```

## Model: the content (what you fill in)

| File                         | Holds          | Must-have fields                                                                                                 |
| ---------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------- |
| `content/profile.md`         | Who you are    | `name`, `role`, `tagline`, `email`; body = About                                                                 |
|                              | Optional       | `handle`, `intro`, `inscription`, `story`, `location`, `availability`, `links`, `resume`, `experience`, `skills` |
| `content/projects/<slug>.md` | One case study | `title`, `tag`, `summary`, `role`, `period`, `order`, `stack`; body = the 4 sections                             |
|                              | Optional       | `links`, `duration`, `thumbnail`, `highlight`, `constraints`, `tradeoffs`, `metrics`                             |

Worked examples: `content/projects/studify.md`, `content/projects/ica.md`. Writing rules: `05-content.md`.

| Profile field              | Shown in                                                       |
| -------------------------- | -------------------------------------------------------------- |
| `handle`                   | Wordmark, "Hello, I'm ... (handle)", footer emblem, page title |
| `tagline`                  | Hero headline (h1), social card                                |
| `intro`                    | One sentence under the headline; meta description              |
| `inscription`              | Text circling the hero roundel                                 |
| `story`                    | Pull quote in About                                            |
| `skills`                   | Grouped list in About                                          |
| `location`, `availability` | Hero utility row (hidden until set)                            |
| `resume`                   | Hero link, menu and footer item (hidden until set)             |

| Project field | Shown in                                                                                                                                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tag`         | Case-study eyebrow                                                                                                                                                                                                    |
| `summary`     | Home card, case-study lead, page description for search engines                                                                                                                                                       |
| `highlight`   | Home card number and case-study hero number                                                                                                                                                                           |
| `constraints` | Chips under Problem                                                                                                                                                                                                   |
| `tradeoffs`   | Choice + cost list under Architecture                                                                                                                                                                                 |
| `metrics`     | Outcome numbers                                                                                                                                                                                                       |
| `order`       | Card order (1 = first)                                                                                                                                                                                                |
| `duration`    | Case-study meta strip (Role, Year, Duration, Stack)                                                                                                                                                                   |
| `thumbnail`   | Home card and case-study header. `src` = path under `public/` without extension; export `<src>-800` and `<src>-1600` as `.avif` and `.webp`; `width`/`height` = the 1600 export. The build fails if a file is missing |

Images inside a case-study body: put the file in `public/` and name its size, e.g. `shot-1505x907.webp`, so the page reserves space before it loads.

## Controller: `src/lib/`

| File            | Does                                                                                                       | Tests                |
| --------------- | ---------------------------------------------------------------------------------------------------------- | -------------------- |
| `content.ts`    | Reads markdown, validates with zod, fails the build with the file and field; every number needs a `source` | `content.test.ts`    |
| `images.ts`     | Thumbnail widths, size-from-filename (no Node imports, safe in the browser)                                | `content.test.ts`    |
| `experience.ts` | zustand store: `mode`, `tier`; `detectTier`, `resolveMode` (URL, saved choice, device)                     | `experience.test.ts` |
| `fall.ts`       | `fallPose()`: Phaethon's position, scale, rotation and the clouds for a scroll position                    | `effects.test.ts`    |
| `loader.ts`     | `loaderTarget()`, `easeToward()`: real progress, minimum pace, 2.5 s cap                                   | `effects.test.ts`    |
| `theme.ts`      | Theme cycle Auto -> Light -> Dark, parsing the saved value                                                 | `effects.test.ts`    |

## View: pages and components

| Route           | Shows                                                                      |
| --------------- | -------------------------------------------------------------------------- |
| `/`             | Loader, header, hero + roundel, work cards, about, contact, footer         |
| `/work/[slug]/` | Header, case study (meta strip, links, image, numbers, 4 sections), footer |

| Component (`src/components/`) | Kind   | Role                                                                         |
| ----------------------------- | ------ | ---------------------------------------------------------------------------- |
| `site/SiteHeader`             | server | Wordmark, toggles slot, the sun menu (`<details>`, works without JS)         |
| `site/MenuEnhancer`           | client | Esc closes the menu and returns focus; links close it; page inert while open |
| `site/ThemeToggle`            | client | Auto / Light / Dark, saved in `localStorage.theme`                           |
| `site/Roundel`                | server | Sky, clouds, inscription ring, Phaethon at rest (`<picture>`, AVIF/WebP)     |
| `site/Ornaments`              | server | `Sun`, `Star`, `Band` (gilt section title)                                   |
| `site/Loader`                 | client | First-visit counter + sunrise; SSR'd markup, driven after hydration          |
| `site/CopyEmail`              | client | Copy button with a live "Copied" state                                       |
| `site/SiteFooter`             | server | Emblem, nav, links, credit, the fall counter slot                            |
| `experience/ModeToggle`       | client | Static / interactive switch (`aria-pressed`)                                 |
| `experience/ExperienceRoot`   | client | Resolves the view; lazy-loads `Effects` in the interactive view              |
| `experience/Effects`          | client | The fall, the clouds, the lantern (separate 1.5 KiB chunk)                   |
| `Thumbnail`, `Markdown`       | server | Pre-sized responsive images; markdown with no browser JS                     |

### Two views, one page

- The page is always the full server-rendered HTML. The **static view** is that HTML with nothing moving.
- The **interactive view** adds `Effects` (sets `<html data-view="dynamic">` and `.falling`) and turns on the slow rotations (`html[data-view="dynamic"] .spin`).
- **Toggle order:** `?mode=static|dynamic`, then `localStorage.mode`, then the interactive view on every device (decided 2026-11-30). Effects degrade on their own: no loader or fall under reduced motion.
- **Before paint** (`layout.tsx` head script): applies the saved theme and decides the loader (`.loading` / `.no-loader`), so neither flashes.

## Performance budget (CI: `pnpm size`)

`scripts/check-size.mjs` measures the built home page (gzip). Baseline 2026-11-30:

| Item                   | Now       | Budget  |
| ---------------------- | --------- | ------- |
| First-load JS          | 139.1 KiB | 150 KiB |
| CSS                    | 8.5 KiB   | 16 KiB  |
| Home HTML              | 10.1 KiB  | 16 KiB  |
| Effects chunk (lazy)   | 1.5 KiB   | 6 KiB   |
| Hero figure (AVIF 480) | 18.2 KiB  | 24 KiB  |

Almost all first-load JS is React + Next's runtime. Unused dependencies (gsap, lenis, motion, three, r3f) are installed but not imported, so they cost nothing; they stay for later phases (see `04-review-notes.md`).

## Must-haves before launch

1. P0 content filled (`05-content.md`).
2. Every page works with JS off and passes axe in both views and themes.
3. Keyboard: every action reachable, focus visible, `Esc` closes overlays and the menu.
4. Reduced motion: no loader, no fall, same content.
5. CI green: lint, typecheck, test, build, size, e2e.
