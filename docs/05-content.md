# 05 - Content

What the site shows, in priority order. Build and fill **P0** first; nothing in P1/P2 starts until P0 is real content, not placeholders.

## Site map

```
/                 Home: hero, selected work, about, experience, skills, contact
/work/[slug]/     One case study per project
```

## Priority

| Priority            | Item                                                                | Where it lives                        | Status                                  |
| ------------------- | ------------------------------------------------------------------- | ------------------------------------- | --------------------------------------- |
| **P0 must-have**    | Name, role, one-line tagline                                        | `content/profile.md`                  | Built, placeholder                      |
| P0                  | 3-4 flagship projects (4 sections each)                             | `content/projects/*.md`               | Built, 1 placeholder                    |
| P0                  | Case study page per project                                         | `/work/[slug]/`                       | Built                                   |
| P0                  | Project thumbnail (large, with alt) + `duration` for the meta strip | new fields in `content/projects/*.md` | Not started (next content-model change) |
| P0                  | Project cards on the home page (eyebrow, title, outcome, thumbnail) | `src/app/page.tsx`                    | Not started (list today)                |
| P0                  | About (2-4 short paragraphs)                                        | `profile.md` body                     | Built, placeholder                      |
| P0                  | Contact: email + GitHub (+ LinkedIn)                                | `profile.md` `email`, `links`         | Built                                   |
| P0                  | Page titles, descriptions, skip link, keyboard focus                | `layout.tsx`                          | Built                                   |
| **P1 should-have**  | Experience timeline                                                 | `profile.md` `experience`             | Optional, off (resume covers it)        |
| P1                  | Skills, grouped (no rating bars)                                    | `profile.md` `skills`                 | Optional, off                           |
| P1                  | Resume PDF                                                          | `public/resume.pdf` + `resume` field  | Field ready, file missing               |
| P1                  | Theme toggle (light/dark)                                           | small client component                | Not started                             |
| P1                  | Styled 404 page                                                     | `src/app/not-found.tsx`               | Not started (default 404 works)         |
| P1                  | Social preview image (Open Graph)                                   | `src/app/opengraph-image.*`           | Not started                             |
| **P2 nice-to-have** | Interactive proof per project                                       | per project                           | Later                                   |
| P2                  | Motion, smooth scroll, water, 3D, CSS 3D orbit                      | see `01-plan.md`                      | Later                                   |
| P2                  | Loader                                                              | see `01-plan.md`                      | Later                                   |
| P2                  | Writing/notes, custom domain, analytics                             | -                                     | Undecided                               |

## Writing a case study

Copy `content/projects/project-one.md`. The file name becomes the URL. Required:

- Front matter: `title`, `tag`, `summary`, `role`, `period`, `order`, `stack`. Optional: `links`, `highlight`, `constraints`, `tradeoffs`, `metrics` (see `06-architecture.md`).
- Body headings, exactly: `## Problem & Constraints`, `## Architecture & Trade-offs`, `## Interactive Proof`, `## Measured Outcome`.
- Every metric needs a `source` (not shown on the site). No source, no number.
- No confidential details: no client names, internal URLs or private data without permission.

The build fails with a clear message if a file breaks these rules.
