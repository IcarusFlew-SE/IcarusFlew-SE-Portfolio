# 06 - Architecture

How the site is built, in Model-View-Controller terms. Static site: everything below runs at **build time** unless marked _browser_.

```
content/*.md  ->  src/lib/content.ts  ->  src/app/**/page.tsx  ->  out/*.html
  (Model)          (validate + load)        (View)                 (static files)
                   (Controller)
                                           + client islands (browser): springs, scroll, canvas
                                             share state through one zustand store
```

## Model: the content (what you fill in)

| File                         | Holds          | Must-have fields                                                                     |
| ---------------------------- | -------------- | ------------------------------------------------------------------------------------ |
| `content/profile.md`         | Who you are    | `name`, `role`, `tagline`, `email`; body = About                                     |
|                              | Optional       | `location`, `availability`, `links`, `resume`, `experience`, `skills`                |
| `content/projects/<slug>.md` | One case study | `title`, `tag`, `summary`, `role`, `period`, `order`, `stack`; body = the 4 sections |
|                              | Optional       | `links`, `duration`, `thumbnail`, `highlight`, `constraints`, `tradeoffs`, `metrics` |

Worked example: `content/projects/project-one.md` (Studify). Writing rules: `05-content.md`.

Why each project field exists (it feeds a planned view):

| Field         | Shown in                                                                                                                                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tag`         | Workspace node label, case-study header                                                                                                                                                                               |
| `summary`     | Home list, workspace preview, page description for search engines                                                                                                                                                     |
| `highlight`   | Case-study hero number ("4 hours, to reconcile...")                                                                                                                                                                   |
| `constraints` | Chips under Problem                                                                                                                                                                                                   |
| `tradeoffs`   | Choice + cost list under Architecture                                                                                                                                                                                 |
| `metrics`     | Outcome numbers; workspace preview                                                                                                                                                                                    |
| `order`       | List and node order                                                                                                                                                                                                   |
| `duration`    | Case-study meta strip (Role, Year, Duration, Stack)                                                                                                                                                                   |
| `thumbnail`   | Home card and case-study header. `src` = path under `public/` without extension; export `<src>-800` and `<src>-1600` as `.avif` and `.webp`; `width`/`height` = the 1600 export. The build fails if a file is missing |

Images inside a case-study body: put the file in `public/` and name its size, e.g. `shot-1505x907.webp`, so the page reserves space before it loads.

## Controller: `src/lib/content.ts`

- Reads markdown, checks it against zod schemas, returns typed data.
- Fails the build with the file name and the broken field. Bad content never ships.
- Enforces honesty: every number (`highlight`, `metrics`) needs a `source`.
- `generateStaticParams` turns each project file into a page; unknown URLs are 404.

## View: pages and components

| Route                       | Shows                                                    | Status       |
| --------------------------- | -------------------------------------------------------- | ------------ |
| `/`                         | Hero, selected work, about, experience, skills, contact  | Built (HTML) |
| `/work/[slug]/`             | Full case study                                          | Built (HTML) |
| `/` interactive (_browser_) | Workspace (scaffold now; nodes, preview, inspector next) | Scaffold     |

### Two views, one page

- **Static view:** the server HTML in `<div data-static-view>`. Works with JS off. This is the Reader Mode.
- **Interactive view:** `DynamicView`, a separate browser-only chunk loaded by `ExperienceRoot`. When it mounts it sets `<html data-view="dynamic">` and CSS hides the static view; until then the static view stays visible (no blank screen).
- **Toggle:** `ModeToggle` in the header switches without reload. Order: `?mode=static|dynamic` in the URL, then the saved choice (`localStorage.mode`), then the device default (interactive unless tier 0).
- **State:** `src/lib/experience.ts` (zustand): `mode`, `tier`. `detectTier` and `resolveMode` are pure and unit tested.

## Interaction layer (_browser_, later phases)

| Piece                         | Library               | Reads                          | Writes                     |
| ----------------------------- | --------------------- | ------------------------------ | -------------------------- |
| Capability tier               | none (feature checks) | reduced motion, save-data, GPU | store `tier`               |
| Smooth scroll                 | lenis                 | -                              | store `scroll`, `velocity` |
| Scroll timelines              | gsap                  | store                          | DOM                        |
| Springs, inspector, node lean | motion                | spring config                  | DOM                        |
| Hero object, water            | r3f / three           | store                          | canvas                     |

One store (`zustand`), one spring config, one canvas. Client components never read content files; pages pass them plain data as props.

## Must-haves before launch

1. P0 content filled (`05-content.md`).
2. Every page works with JS off and passes axe.
3. Keyboard: every action reachable, focus visible, `Esc` closes overlays.
4. Reduced motion: no travel, same content.
5. CI green: lint, typecheck, test, build.
