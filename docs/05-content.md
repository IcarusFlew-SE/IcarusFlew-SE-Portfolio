# 05 - Content

What the site shows and how to write it. All content is Markdown in `content/`, validated by `src/lib/content.ts`: the build fails with the file and field if anything is wrong.

## Site map

```
/                 Home: hero, selected work, about (story + skills), contact
/work/<slug>/     One case study per file in content/projects/
/sitemap.xml      Generated from content/
404               "Flew a little off course."
```

## Status

| Priority | Item                                                            | Where it lives                                 | Status                                                    |
| -------- | --------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| P0       | Name, role, tagline, intro                                      | `content/profile.md`                           | Done                                                      |
| P0       | 3-4 flagship projects, 4 sections each, thumbnail + `duration`  | `content/projects/*.md`, `public/work/<slug>/` | 2 done (Studify, ICA); slot ready: `_template.md` (draft) |
| P0       | About, contact (email, GitHub, LinkedIn), location + live clock | `profile.md`                                   | Done                                                      |
| P1       | Resume PDF                                                      | `public/resume.pdf` + `resume` field           | Field ready, file missing                                 |
| P1       | Availability line                                               | `availability` field                           | Missing                                                   |
| P1       | Skills, grouped (no rating bars)                                | `profile.md` `skills`                          | Done                                                      |
| P1       | Experience timeline                                             | `profile.md` `experience`                      | Not rendered (schema only; the resume covers it)          |
| P2       | Proof video per case study (09, item 2)                         | owner recordings                               | Waiting on owner                                          |
| P2       | Hand-masked Phaethon cut-out                                    | `public/art/phaethon-{480,800}.{avif,webp}`    | Optional; same file names                                 |
| P2       | Writing/notes, analytics                                        | -                                              | Not planned                                               |

## Profile fields (`content/profile.md`)

Required: `name`, `role`, `tagline`, `email`; the body is the About text.

| Field                      | Shown in                                                       |
| -------------------------- | -------------------------------------------------------------- |
| `handle`                   | Wordmark, "Hello, I'm ... (handle)", footer emblem, page title |
| `tagline`                  | Hero headline (h1), social card                                |
| `intro`                    | One sentence under the headline; meta description              |
| `inscription`              | Text circling the hero roundel (auto-fitted)                   |
| `story`                    | Pull quote in About                                            |
| `skills`                   | Grouped list in About                                          |
| `location`, `availability` | Hero utility row and contact line (hidden until set)           |
| `timezone`                 | Live local time in the hero; must be an IANA zone              |
| `resume`                   | Hero link, menu and footer item (hidden until set)             |
| `links`                    | Contact rows; `https://` only                                  |

## Project fields (`content/projects/<slug>.md`)

The file name is the URL and must be kebab-case. Required: `title`, `tag`, `summary`, `role`, `period`, `order`, `stack`.

| Field         | Shown in                                                                                                                                                                                                                           |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `summary`     | Home card, case-study lead, next-case-study link, meta description                                                                                                                                                                 |
| `tag`         | Case-study eyebrow (2-8 capitals or digits)                                                                                                                                                                                        |
| `order`       | Card order (1 = first)                                                                                                                                                                                                             |
| `duration`    | Meta strip (Role, Year, Duration, Stack)                                                                                                                                                                                           |
| `thumbnail`   | Home card, case-study header, next-case-study link. `src` = path under `public/` without extension; export `<src>-800` and `<src>-1600` as `.avif` and `.webp`; `width`/`height` = the 1600 export. A missing file fails the build |
| `highlight`   | Big number on the card and case-study header                                                                                                                                                                                       |
| `constraints` | Chips under Problem                                                                                                                                                                                                                |
| `tradeoffs`   | Choice + cost list under Architecture                                                                                                                                                                                              |
| `metrics`     | Outcome numbers                                                                                                                                                                                                                    |
| `links`       | Live app / Source buttons                                                                                                                                                                                                          |

## Writing a case study

1. Copy `content/projects/_template.md` to `content/projects/<kebab-name>.md`. It starts as `draft: true`: visible in `pnpm dev`, never built for the live site. Delete the `draft` line to publish. (Files starting with `_` are never pages.)
2. Body headings, exactly: `## Problem & Constraints`, `## Architecture & Trade-offs`, `## Interactive Proof`, `## Measured Outcome`.
3. Every number (`highlight`, `metrics`) needs a `source`. It is never shown. No source, no number.
4. Images in the body: put the file in `public/` and name its size, e.g. `shot-1600x805.webp`, so the page reserves space before it loads.
5. No confidential details: no client names, internal URLs or private data without permission.
6. `pnpm test` validates every real file; the new page, its axe checks and its image checks appear automatically.

## Still needed from the owner

- `availability` and `public/resume.pdf` + `resume: "/resume.pdf"` in `profile.md`.
- One or two more projects (the design is built for 3-4).
- Screen recordings for the proof loops (09, phase D).
