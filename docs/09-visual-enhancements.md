# 09 - Visual enhancements (plan, 2026-12-07)

Ten ideas from the owner, judged against [DESIGN.md](DESIGN.md). Built 2026-12-07: phase A (8, 5, 3b, 9) and item 1 (type-cut on the 404 page, home card plates and the case-study hero). Status lives in [01-plan.md](01-plan.md), phase 9.

## Rules every item follows

1. **One story.** It reads as part of the Phaethon/sun story or as a craft detail of a printed page.
2. **One moving thing per screen** besides the fall.
3. **Static first.** JS off, `?mode=static` and reduced motion show the finished state at once.
4. **Fine pointer for hover**, tier 2+ for anything costly.
5. **Case studies stay calm** (owner's decision): only hover or one-off polish there.
6. **Budgets:** no new first-load JS; CSS +2 KiB gzip in total; video only lazily, in view, never on save-data.

## Verdicts

| #   | Idea                       | Verdict | What we build                                                                    | Where                           | Tier | Cost |
| --- | -------------------------- | ------- | -------------------------------------------------------------------------------- | ------------------------------- | ---- | ---- |
| 8   | Split-flap time            | Adopt   | Clock digits flip once a minute on printed tiles                                 | Home hero                       | 1    | S    |
| 5   | Text roll on hover         | Adopt   | Link rolls to a gilt copy of itself (also on keyboard focus)                     | Sun menu, footer, contact rows  | 1    | S    |
| 10  | Flip animations            | Adopt   | FLIP morph: card screenshot and title fly into the case-study header (08 U2)     | Home -> case study              | 2    | M    |
| 3b  | Dynamic tab                | Adapt   | Hidden tab: "The sun is setting..." + setting-sun favicon; restored on return    | All pages                       | 0/1  | S    |
| 9   | Scroll text reveal         | Adapt   | Used once: the Phaethon quote "inks in" word by word (colour only)               | Home About                      | 1    | S    |
| 6   | Scrollytelling             | Adapt   | The fall already is one; add chapter marks on the altimeter                      | Home                            | 1    | S    |
| 4   | Holographic cards          | Adapt   | Gold leaf, not rainbow foil: a gilt sheen follows the pointer on the card plate  | Home work cards                 | 2    | S-M  |
| 3a  | Season swapping            | Adapt   | Hours of the sun (KL has no seasons): roundel sky follows dawn, day, dusk, night | Home roundel                    | 1    | M    |
| 1   | ASCII art                  | Adapt   | "Type-cut": an image develops from glyphs into the real picture, once            | 404 (static), case-study plates | 2    | M    |
| 2   | Video ribbons              | Adapt   | One muted 6-10 s proof loop per case study, poster first, with a Pause button    | Case study "Interactive Proof"  | 1    | M    |
| 7   | Image sequence on scroll   | Skip    | No real frames exist; item 2 shows the same at a tenth of the weight             | -                               | -    | -    |
| -   | Rainbow foil, 3D card flip | Skip    | Breaks "no neon gradients"; a flip hides content from keyboard users             | -                               | -    | -    |

## How each one is built

| #   | Build                                                                                                                                                                                   | Done when                                                              |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 8   | `LocalTime.tsx` already ticks each minute. Each digit is a tile (old/new value); CSS `rotateX` on the halves, 260 ms `--spring`. `<time>` stays the readable text, tiles `aria-hidden`. | e2e with a fake clock sees a flip; reduced motion swaps instantly      |
| 5   | CSS only: the copy is `aria-hidden` (or a `::after` from `data-label`), `overflow: clip`, triggered by `:hover` and `:focus-visible`.                                                   | Link names unchanged in the accessibility tree; no layout shift        |
| 10  | React `<ViewTransition>` named `shot-<slug>` / `title-<slug>` on both pages (`node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`).                                       | No CLS; Back returns to the card; no morph on reload or reduced motion |
| 3b  | About 20 lines on `visibilitychange` in a root-layout island; one extra SVG favicon; one swap per hide.                                                                                 | e2e hides/shows the page and gets the exact title back                 |
| 9   | Words wrapped server-side; CSS `animation-timeline: view()` behind `@supports`.                                                                                                         | Full ink in static view, reduced motion, unsupported browsers          |
| 6   | `Effects.tsx` measures chapter offsets on resize; pure mapping in `lib/fall.ts` + test; decorative.                                                                                     | Marks line up with chapter starts at 3 viewport sizes                  |
| 4   | Same pointer handler as the tilt (`enhance.ts`): set `--mx/--my`; one `radial-gradient` in `::after`, `soft-light`, max 0.35 opacity.                                                   | Screenshot text stays readable; touch gets nothing                     |
| 3a  | A client hook sets `data-hour` on `.roundel` from KL time (`lib/clock.ts`); CSS swaps sky tokens; `Sky.tsx` gets a `uHour` uniform. Server HTML = day.                                  | Fake clock shows all four phases; JS off shows day                     |
| 1   | A build script samples luminance into ` .:-=+*#%@`. 404: static text, zero JS. Plates: a 2D canvas fades to the real `<img>` underneath, once per session.                              | LCP unchanged; reduced motion and JS off show the image only           |
| 2   | `<video muted playsinline loop preload="none" poster>`, AV1 + H.264 under 600 KB, played only in view; schema fields `proof.video`, `proof.frames`.                                     | Poster on save-data, reduced motion and JS off; Pause by keyboard      |

## Colour (decorative only, never behind text)

| Token            | Light                      | Dark                               | Use                      |
| ---------------- | -------------------------- | ---------------------------------- | ------------------------ |
| `--foil`         | `#FFF3CF`                  | `#FFD98A`                          | Gold-leaf sheen (item 4) |
| Sky, dawn        | `#F3E3D3` / `#C9B7C4`      | light pair, 60% toward umber night | Roundel, 06:00-08:59 KL  |
| Sky, day (today) | `#DFE6E8` / `#B8C7CF`      | `#2A1D14` / `#130B07`              | Roundel, 09:00-16:59     |
| Sky, dusk        | `#F1D9B8` / `#B58A6E`      | light pair, 60% toward umber night | Roundel, 17:00-19:29     |
| Sky, night       | `#3A3550` / `#1B1A2A`      | light pair, 60% toward umber night | Roundel, 19:30-05:59     |
| Type-cut glyphs  | `text-gilt-ink` on `paper` | gold on walnut                     | 404 and plates (item 1)  |

The interface tokens in DESIGN.md section 2 do not change, so every AA pair still holds.

## Phases

| Phase | Items                                         | Needs                     | Est.     |
| ----- | --------------------------------------------- | ------------------------- | -------- |
| A     | 8 split-flap, 5 text roll, 3b tab, 9 ink-in   | Nothing                   | 1 day    |
| B     | 10 FLIP morph, 6 altimeter marks, 4 gold leaf | Phase A merged            | 1-2 days |
| C     | 3a hours of the sun                           | The clock hook from A     | 0.5 day  |
| D     | 1 type-cut, 2 proof loop                      | Owner's screen recordings | 2+ days  |

Each phase ships with: an e2e test per behaviour (reduced motion and JS off included), axe clean on every page and theme, `pnpm size` in budget, and a row in DESIGN.md's motion table.

Browser support (2026-12-07): CSS scroll-driven animations in Chrome 115+, Safari 26, Firefox 159 ([WebKit](https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/), [InfoQ](https://infoq.com/news/2026/12/firefox-159-scroll-animations)). Same-document view transitions are Baseline ([web.dev](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available)); cross-document is partial in Firefox ([caniuse](https://caniuse.com/cross-document-view-transitions)).

## Owner decisions (2026-12-07)

1. Type-cut: both the 404 page and plates (home cards + case-study hero), one-off per image per session. Built; revisit after seeing it live.
2. Hours of the sun: Kuala Lumpur time.
3. Proof loops: open (owner to record, or recorded with Playwright from the live apps).
4. Sticky architecture scrollytelling (08 U9): kept out for now.
