# 07 - Developer guide

How the project fits together, and **exactly where to go** to change something.
Line numbers are as of 2026-11-30. If they have drifted, search for the quoted symbol (`fallPose`, `--band`, …), which is stable.

Related: what we build ([PRD.md](PRD.md)), how it looks ([DESIGN.md](DESIGN.md)), why decisions were made ([04-review-notes.md](04-review-notes.md)), content rules ([05-content.md](05-content.md)).

---

## 1. Quick start

```bash
pnpm install          # Node >= 22.12, pnpm (version pinned in package.json "packageManager")
pnpm dev              # http://localhost:3000
```

Before every commit (CI runs the same in `.github/workflows/deploy.yml`):

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm size && pnpm e2e
```

| Command       | What it does                                                  | Config                      |
| ------------- | ------------------------------------------------------------- | --------------------------- |
| `pnpm build`  | Static export to `out/` (what GitHub Pages serves)            | `next.config.ts`            |
| `pnpm test`   | Vitest, `src/**/*.test.ts` (pure logic + content validation)  | -                           |
| `pnpm e2e`    | Playwright + axe against `out/` (run `build` first)           | `playwright.config.ts`      |
| `pnpm size`   | Gzip budgets for first-load JS, CSS, HTML and each lazy chunk | `scripts/check-size.mjs:10` |
| `pnpm format` | Prettier (with Tailwind class sorting)                        | `.prettierrc.json`          |

This Next.js (16.4) is newer than most references: read `node_modules/next/dist/docs/` before using a Next API.

---

## 2. Mental model

### Three layers

```
content/*.md  ──►  src/lib/content.ts  ──►  src/app/**/page.tsx  ──►  out/*.html
 (what)            (validate: zod)          (render on the server, no JS needed)
                                                    │
                                                    ▼  after first paint, browser only
                                   src/components/experience/*  (the interactive view)
```

1. **Content** is Markdown with YAML front matter. Nothing visitor-facing is hard-coded in components.
2. **`src/lib/`** is pure TypeScript: parsing, maths, state. Everything here is unit-tested.
3. **Pages and components** render HTML on the server. Only interactive pieces are `"use client"`.

### Two views of the same page

| View            | What runs                                                             | How it is chosen                                                       |
| --------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Static**      | Plain HTML + CSS. Works with JS off.                                  | `?mode=static`, or the visitor turned the **Interactive** toggle off   |
| **Interactive** | The static page plus effects layered on top (default on every device) | Default; `?mode=dynamic`; saved choice. See `src/lib/experience.ts:29` |

### Capability tiers (what each device gets in the interactive view)

Decided once per load by `detectTier()` at `src/lib/experience.ts:16`.

| Tier | Device                       | Loads                                                                          |
| ---- | ---------------------------- | ------------------------------------------------------------------------------ |
| 0    | Reduced motion or data saver | Nothing moves (no loader, no fall). The view toggle still reads "on".          |
| 1    | No WebGL                     | `Effects` (fall, clouds, lantern, altimeter) + `enhance` (lenis, gsap, motion) |
| 2    | < 4 cores or < 4 GB memory   | Same as tier 1                                                                 |
| 3    | Everything else              | Tier 1 + the WebGL sky (`Sky.tsx`, three.js)                                   |

### Page-load timeline (home page)

1. **Head script, before paint** (`src/app/layout.tsx:44`): applies the saved theme, then decides whether the loader shows (adds `html.loading` or `html.no-loader`).
2. **Server HTML paints**: full content, readable, no JS needed.
3. **Hydration**: `Loader` (`src/components/site/Loader.tsx`) runs the 00-100 counter, then flies its sun into the menu button.
4. **`ExperienceRoot`** (`src/components/experience/ExperienceRoot.tsx:14`) calls `initExperience()` and loads `Effects` only if the mode is "dynamic".
5. **`Effects`** (`src/components/experience/Effects.tsx`) starts the fall, then loads `enhance.ts` at tier 1+ (`:104`) and `Sky.tsx` at tier 3 (`:148`).

---

## 3. Repository map

```
content/
  profile.md                 who you are: hero, about, skills, links, location/timezone
  projects/<slug>.md         one case study each; file name = URL (/work/<slug>/)
public/
  art/phaethon-{480,800}.{avif,webp}   the hero figure
  work/<slug>/               project images (see "Images" below)
  textures/                  plaster, grain, cloud SVGs
  og.png                     social preview image (1200x630)
src/
  app/
    layout.tsx               <html>, fonts, site metadata, head script
    page.tsx                 home: hero, work, about, contact
    work/[slug]/page.tsx     case-study template
    not-found.tsx            404 (exported to out/404.html)
    icon.svg                 favicon (the sun)
    globals.css              tokens, every custom class, all motion CSS
  lib/                       pure logic (all tested)
    content.ts               schemas, parsing, chapter split, build-time checks
    experience.ts            tiers, view mode, shared zustand store
    fall.ts                  Phaethon's fall path (pure maths)
    loader.ts                loader timing
    clock.ts                 local time for a time zone
    theme.ts                 Auto/Light/Dark cycle
    images.ts                thumbnail widths, size-from-filename
  components/
    Markdown.tsx             server Markdown renderer (no raw HTML)
    Thumbnail.tsx            <picture> with AVIF/WebP srcset
    site/                    always-present UI (header, footer, menu, roundel, clock…)
    experience/              interactive view only (lazy, browser only)
scripts/check-size.mjs       size budgets
e2e/a11y.e2e.ts              all end-to-end + accessibility tests
docs/                        this guide and the decision records
```

---

## 4. "I want to change…" → go here

### Content (no code)

| Change                      | File:line                                    | Notes                                                                         |
| --------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------- |
| Name, role                  | `content/profile.md:3`                       |                                                                               |
| Hero headline               | `content/profile.md:6` (`tagline`)           | Also the default `<title>` and meta description                               |
| Words circling the roundel  | `content/profile.md:8` (`inscription`)       | Length is auto-fitted (`textLength` at `src/components/site/Roundel.tsx:37`)  |
| GitHub / LinkedIn links     | `content/profile.md:11`                      | `https://` only (validated)                                                   |
| Skills table                | `content/profile.md:18`                      |                                                                               |
| Location and live clock     | `content/profile.md:29-30`                   | `timezone` must be an IANA zone (`Asia/Kuala_Lumpur`); a typo fails the build |
| Availability, resume        | `content/profile.md:31-32`                   | Uncomment. A resume adds a "Resume" nav item automatically                    |
| About text                  | `content/profile.md`, below the second `---` | Markdown                                                                      |
| A case study's text         | `content/projects/<slug>.md`, body           | Needs exactly these `##` headings: `src/lib/content.ts:11`                    |
| Card order on the home page | `order:` in each project's front matter      | Lowest first                                                                  |
| Headline number on a card   | `highlight:` in front matter                 | `source` is required (never rendered): no invented metrics                    |

**Add a project:**

1. Create `content/projects/<kebab-slug>.md`; copy the front matter from `content/projects/ica.md`.
2. Export the cover as `public/work/<slug>/<name>-800.{avif,webp}` and `-1600.{avif,webp}`, then set `thumbnail.src: /work/<slug>/<name>` (no extension). A missing file fails the build (`src/lib/content.ts:182`).
3. Body images: name them with their size, e.g. `shot-1600x805.webp`, so no layout shift (`src/lib/images.ts`).
4. Run `pnpm test`: the content test validates every real file. The new page, its axe checks and its image checks appear automatically.

### Look and feel

| Change                             | File:line                                                                                                                 | Notes                                                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Colours (light and dark)           | `src/app/globals.css:31` (`:root`)                                                                                        | Each token is `light-dark(light, dark)`. Check contrast (axe runs in e2e)                                 |
| Gold numerals / screenshot mount   | `globals.css:45` `--gilt-ink`, `:51` `--plate`                                                                            | `--gold` is for rules; `--gilt-ink` is gold that passes AA as text                                        |
| Expose a token as a Tailwind class | `globals.css:3` (`@theme`)                                                                                                | Default Tailwind colours are removed on purpose                                                           |
| Fonts                              | `src/app/layout.tsx:6-17`                                                                                                 | Display = Cormorant Garamond, body and labels = Geist (sentence case), Geist Mono only for aligned digits |
| The one spring curve               | `globals.css:50` `--spring`                                                                                               | JS springs: `src/components/experience/enhance.ts:14`                                                     |
| Section / chapter heading          | `globals.css:130` (`.chapter`), component `ChapterHeading` at `src/components/site/Ornaments.tsx:60`                      | Numeral + double gold rule + title; used on home and case studies                                         |
| Right strip for the fall           | `globals.css` (`html.fall-room .rail`), set in `layout.tsx` head script, synced by `Effects.tsx` and `ExperienceRoot.tsx` | Interactive view only; static view is full width                                                          |
| Focus ring                         | `globals.css:109`                                                                                                         |                                                                                                           |
| Paper/plaster texture              | `globals.css:78` (`body::before`)                                                                                         |                                                                                                           |
| Engraving colour in dark mode      | `globals.css:97` and `:105` (`.engraving` filter)                                                                         |                                                                                                           |
| Reduced-motion override            | `globals.css:593`                                                                                                         |                                                                                                           |

### Home page (`src/app/page.tsx`)

| Area                                      | Line                                               | Notes                                                                                 |
| ----------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Page width / gutters                      | `:16`                                              | `wrap`; sections after the hero also get `.rail` (keeps 27vw free, `globals.css:427`) |
| Hero                                      | `:35`                                              | Utility row + clock at `:65`, magnetic button at `:70`                                |
| Selected work cards                       | `:132`                                             | Stagger (image side swap) at `:142`                                                   |
| About                                     | `:203`                                             |                                                                                       |
| Contact                                   | `:242`                                             | Email has a copy button (`src/components/site/CopyEmail.tsx`)                         |
| Nav items (max 4, header + footer + menu) | `src/components/site/SiteHeader.tsx:9` (`siteNav`) |                                                                                       |
| Footer                                    | `src/components/site/SiteFooter.tsx`               | Image credit `:57`                                                                    |

### Case-study page (`src/app/work/[slug]/page.tsx`)

| Area                                       | Line   | Notes                                                                           |
| ------------------------------------------ | ------ | ------------------------------------------------------------------------------- |
| Share preview (Open Graph)                 | `:25`  |                                                                                 |
| Which data shows inside which chapter      | `:48`  | `extras()`: constraints → Problem, trade-offs → Architecture, metrics → Outcome |
| Meta strip (Role, Year, Duration, Stack)   | `:107` |                                                                                 |
| Header (title, summary, links, big number) | `:129` |                                                                                 |
| Framed cover image                         | `:186` | `.frame` at `globals.css:523`                                                   |
| Chapter list (sticky, wide screens)        | `:198` | Component: `src/components/site/ChapterRail.tsx` (active band at `:21`)         |
| Chapter headings                           | `:219` | Chapters come from `splitChapters()`, `src/lib/content.ts:103`                  |
| Next case study                            | `:236` | Wraps around to the first project                                               |

### Interactive view

| Change                                      | File:line                                                                                   | Notes                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Default view / URL override                 | `src/lib/experience.ts:29` (`resolveMode`)                                                  | Storage key `mode`                                                      |
| Tier thresholds                             | `src/lib/experience.ts:16` (`detectTier`)                                                   |                                                                         |
| Fall path: size, position, spin, dimming    | `src/lib/fall.ts:30`; spin `:58`, narrow dimming `:59`                                      | Pure: tests in `src/lib/effects.test.ts`                                |
| When the clouds part                        | `src/lib/fall.ts:60`                                                                        |                                                                         |
| Fall / clouds / lantern / altimeter wiring  | `src/components/experience/Effects.tsx:46` (frame), `:85` (lantern), `:72` (altimeter text) |                                                                         |
| Lantern strength                            | `globals.css:49` (`--lamp`), shape at `.lamp` (`:404`)                                      | Keep it light: text under it must stay AA                               |
| Altimeter look                              | `globals.css:629`                                                                           | Hidden below 60rem and when not falling                                 |
| Loader length                               | `src/lib/loader.ts:4-5` (`MIN_S`, `MAX_S`)                                                  | CSS safety net: `.loader` animation delay, `globals.css:434`            |
| Loader text                                 | `src/components/site/Loader.tsx:87`                                                         |                                                                         |
| Smooth-scroll feel                          | `src/components/experience/enhance.ts:28` (`lerp`)                                          | Lower = floatier                                                        |
| Scroll scenes (hero drift, stars, parallax) | `enhance.ts:55` (`gsap.context`), `:63`, `:80`, `:96`                                       |                                                                         |
| Card tilt / magnetic button strength        | `enhance.ts:145`, `:159`; spring `:14`                                                      | Make any element magnetic: add `data-magnetic`                          |
| Sun rays answering scroll speed             | `enhance.ts:47`                                                                             |                                                                         |
| WebGL sky colours / clouds / sun            | `src/components/experience/Sky.tsx:37` (palette), `:49` (cloud parting)                     | Shader source starts at `:19`                                           |
| Sky quality and fallback                    | `Sky.tsx:122` (`dpr`), `:128` (`PerformanceMonitor`)                                        |                                                                         |
| Headline landing after the loader           | `globals.css:525` (`html.landing`), class added in `Loader.tsx` `finish()`                  | The only page-load motion; per-section fade-ups were removed on purpose |
| Slow rotations (`.spin`)                    | `globals.css:383`                                                                           | Speed per element via `style={{ "--spin": "40s" }}`                     |

### Site-wide

| Change                                       | File:line                                                                          |
| -------------------------------------------- | ---------------------------------------------------------------------------------- |
| Domain, default title, social preview        | `src/app/layout.tsx:25-31`                                                         |
| Theme cycle order and labels                 | `src/lib/theme.ts:3`                                                               |
| Sun menu (open/close, Esc, inert background) | `src/components/site/SiteHeader.tsx:37`, `src/components/site/MenuEnhancer.tsx:15` |
| Favicon                                      | `src/app/icon.svg`                                                                 |
| 404 page                                     | `src/app/not-found.tsx`                                                            |
| Size budgets                                 | `scripts/check-size.mjs:10`                                                        |
| CI / deploy                                  | `.github/workflows/deploy.yml`                                                     |

---

## 5. Contracts: names the JavaScript depends on

Effects find elements by these ids, classes and attributes. **Renaming one silently disables an effect**: e2e catches most of them, not all.

| Hook                           | Defined in                              | Used by                                            |
| ------------------------------ | --------------------------------------- | -------------------------------------------------- |
| `#hero`, `#hero-title`         | `src/app/page.tsx:35`                   | `Effects.tsx` (fall start), `enhance.ts:63`        |
| `#phaethon-rest`               | `src/components/site/Roundel.tsx:51`    | `Effects.tsx` (where the fall begins)              |
| `.roundel .sky`                | `Roundel.tsx`                           | `Sky.tsx` (canvas is portalled into it)            |
| `[data-cloud]`                 | `Roundel.tsx:47`                        | `Effects.tsx` (CSS clouds part)                    |
| `[data-fell]`                  | `src/components/site/SiteFooter.tsx:66` | `Effects.tsx`; also the size script's chunk marker |
| `#work li > a`, `#work li img` | `page.tsx:132`                          | `enhance.ts` (tilt, parallax)                      |
| `[data-magnetic]`              | `page.tsx:70`                           | `enhance.ts:159`                                   |
| `#sun`, `.sun-rays-wrap`       | `SiteHeader.tsx`, `Ornaments.tsx:21`    | `Loader.tsx` (sun lands here), `enhance.ts:47`     |
| `#site-menu`                   | `SiteHeader.tsx:37`                     | `MenuEnhancer.tsx`, `enhance.ts:41`                |
| `.chapter-rule > svg`          | `Ornaments.tsx:60`                      | `enhance.ts:80` (stars turn with scroll)           |
| `data-lenis-prevent`           | `SiteHeader.tsx` (menu panel)           | lenis: panel scrolls, not the page                 |

State flags on `<html>` (CSS reads them):

| Flag                      | Set by              | Meaning                                    |
| ------------------------- | ------------------- | ------------------------------------------ |
| `data-theme="light        | dark"`              | head script, ThemeToggle                   | Saved theme (absent = follow the OS) |
| `.loading` / `.no-loader` | head script, Loader | Loader running / not shown                 |
| `data-view="dynamic"`     | Effects             | Interactive view is active                 |
| `.falling`                | Effects             | The fall is running (hides resting figure) |
| `.lenis`                  | lenis               | Smooth scroll active                       |
| `.sky-gl`                 | Sky                 | WebGL sky drawn (hides CSS sun and clouds) |

Browser storage: `localStorage.theme`, `localStorage.mode`, `sessionStorage.loaded` (loader shown this session).

### Shared store (`src/lib/experience.ts:70`)

| Field                   | Written by                               | Read by                                   |
| ----------------------- | ---------------------------------------- | ----------------------------------------- |
| `ready`, `tier`, `mode` | `initExperience()` (`:85`), `ModeToggle` | `ExperienceRoot`, `ModeToggle`, `Effects` |
| `clouds`                | `Effects.tsx:63` every frame             | `Sky.tsx` via `getState()` (no re-render) |
| `pointer`               | `Effects.tsx` lantern handler            | `Sky.tsx` via `getState()`                |

Rule: per-frame values are read with `useExperience.getState()` inside loops, never selected in a component.

---

## 6. Recipes

**Add a new interactive effect**

1. Pure maths first in `src/lib/` with a test (pattern: `fall.ts` + `effects.test.ts`).
2. Wire it in `Effects.tsx` (no libraries) or `enhance.ts` (needs lenis/gsap/motion). Never import an effect library into a server or always-loaded component.
3. Transform and opacity only. Register cleanup: the view toggle must undo everything without a reload (e2e: "fully off in the static view").
4. Under reduced motion nothing runs: `Effects` returns early, so code placed after that is safe.
5. `pnpm build && pnpm size`: if a budget fails, shrink the code; raise a budget only deliberately, with a note in `docs/04-review-notes.md`.

**Add a section to the home page**

Copy the About block (`page.tsx:205`): `<section id=… aria-labelledby=… className={section}>`, a `<ChapterHeading id=… numeral="IV">`, then the content. Add it to `siteNav` only if the nav stays at 4 items or fewer.

**Add a colour**

Add `--name: light-dark(…, …)` in `:root` (`globals.css:31`), map it in `@theme` as `--color-name: var(--name)`, then use `text-name` / `bg-name`. Never put raw hex in components.

---

## 7. Testing and debugging

| Need                     | How                                                                                                                                    |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| See the static view      | `/?mode=static` (and `?mode=dynamic` to return; the choice is saved)                                                                   |
| See the loader again     | DevTools → Application → Session storage → delete `loaded`                                                                             |
| Reset theme/view choices | Delete `localStorage` keys `theme` and `mode`                                                                                          |
| Reduced motion           | DevTools → Rendering → "Emulate prefers-reduced-motion". Windows "Animation effects: off" also triggers it                             |
| Hydration warning in dev | Usually a browser extension editing `<body>` (Grammarly). `<body suppressHydrationWarning>` covers that; anything deeper is a real bug |
| Where a test lives       | Logic: `src/lib/*.test.ts`. Behaviour and a11y: `e2e/a11y.e2e.ts` (index of tests from `:45`)                                          |
| Run one e2e test         | `pnpm build && pnpm exec playwright test -g "chapter rail"`                                                                            |
| Size budget fails        | `pnpm size` prints which chunk; lazy chunks are found by marker strings (`scripts/check-size.mjs:45-56`)                               |

---

## 8. Guardrails (from the project rules)

- HTML first: everything readable with JS off; effects only add.
- One content source (`content/`), validated; no invented metrics: every number has a `source`.
- `"use client"` only where interaction needs it.
- One WebGL canvas (`Sky.tsx`), `aria-hidden`, lazy.
- WCAG 2.2 AA: 44px targets, visible focus, a reduced-motion path. axe runs in both themes in CI.
- Static export: no API routes, server actions or image optimizer.
- Library roles: lenis = scroll, gsap = scroll timelines, motion = springs, zustand = shared state, r3f = the canvas.
