# Design

Last updated: 2026-12-07. What we build and why: [PRD.md](PRD.md). Sources and research: [references/README.md](references/README.md).

## 1. Direction: "the fall of Phaethon"

The handle is **IcarusFlew**, so the site tells that story. Phaethon (and Icarus) flew too close to the sun; both myths are about ambition without measurement. The site's line: **aim high, and still check the wax** (build, test, measure, ship).

Principles:

1. **Content first, effects second.** Every page is readable HTML that works with JavaScript off. Effects sit on top and can be turned off (the view toggle).
2. **A Renaissance print, not a costume.** Pigments, gilt rules, an engraving, a Garamond. Modern contrast, spacing and controls. No faux parchment edges, no scroll ornaments, no Latin filler.
3. **One story, one object.** The sun is the loader, the menu button and the emblem. Phaethon is the hero figure and falls through the whole page.
4. **Show, don't decorate.** Every moving thing either tells the story (the fall, the sunrise) or helps you use the page (the menu, the lantern on what you point at).

## 2. Colour

Two themes from one set of pigments. Every colour is a token in `src/app/globals.css` (`light-dark()`), used through Tailwind classes (`bg-paper`, `text-ink`, `text-muted`, `border-line`, `text-accent`, `bg-band`, `text-on-band`, `border-gold`). No raw colours in components.

| Token       | Light: Florentine fresco | Dark: Venetian chiaroscuro | Use for                                  |
| ----------- | ------------------------ | -------------------------- | ---------------------------------------- |
| `paper`     | Lime plaster `#F5EFE6`   | Walnut `#110905`           | Page background (with texture on top)    |
| `surface`   | Travertine `#EAE2D4`     | Burnt umber `#21150E`      | Cards, footer                            |
| `ink`       | Iron-gall ink `#221811`  | Gesso `#ECE7DE`            | Text                                     |
| `muted`     | `#5D4F43`                | `#B9AD9D`                  | Secondary text, labels                   |
| `line`      | `#B9B0A3`                | `#473A32`                  | 1px hairlines (decorative)               |
| `accent`    | Lapis `#1B4BA9`          | Vermilion `#F2744C`        | Links, buttons, focus ring, "Case study" |
| `on-accent` | Lime plaster             | Walnut                     | Text on accent fills                     |
| `band`      | Pale gilt `#EFE2C2`      | Burnt umber                | Text selection, sun-menu light           |
| `on-band`   | Iron-gall ink            | Burnished gold `#E4B65C`   | Selected text                            |
| `gold`      | `#B8862F`                | `#E4B65C`                  | Gilt rules, borders (decorative)         |
| `gilt-ink`  | `#7A5518`                | `#E4B65C`                  | Gold as text: numerals, card eyebrows    |
| `plate`     | `#2A1F17`                | `#1A110B`                  | Dark mount behind project screenshots    |

The sun and its rays are always gold (`#E4B65C`); the sky inside the roundel is a pale lapis wash (light) or umber night (dark).

### Contrast (WCAG 2.2 AA, checked)

| Pair                               | Light       | Dark        |
| ---------------------------------- | ----------- | ----------- |
| `ink` on `paper`                   | 15.2:1      | 16.0:1      |
| `muted` on `paper` / on `surface`  | 6.7 / 6.0:1 | 8.8 / 7.9:1 |
| `accent` on `paper` / on `surface` | 7.0 / 6.2:1 | 6.9 / 6.3:1 |
| `on-accent` on `accent` (buttons)  | 7.0:1       | 6.9:1       |
| `on-band` on `band`                | ~9:1        | 9.5:1       |

axe re-checks every page, view and theme in `pnpm e2e`. Gold (`gold`) is never used for small text in the light theme.

### Texture

`body::before` paints a fixed plaster mottling plus fine grain (`public/textures/*.svg`, SVG turbulence, ~400 bytes each, rendered once). Light theme multiplies it into the plaster; dark theme lifts the walnut slightly, like canvas weave.

## 3. Typography

| Role    | Font (next/font, self-hosted) | Use                                                                       |
| ------- | ----------------------------- | ------------------------------------------------------------------------- |
| Display | Cormorant Garamond 500/600    | Headline, chapter titles and numerals, project titles, big numbers, quote |
| Body    | Geist                         | Paragraphs, buttons, labels, meta strip, stack                            |
| Mono    | Geist Mono                    | Only where digits must line up: altimeter, scroll badge                   |

Hero headline `clamp(2.6rem, 5.4vw, 4.6rem)`; chapter titles `clamp(2.6rem, 5.2vw, 4.4rem)` (2-2.75rem inside a case study's reading column). **Everything is sentence case**: labels are 14px Geist in `muted` or `gilt-ink`, never tracked-out capitals. The only capitals left are the wordmark (it is the logo) and the inscription rings (carved lettering). Numbers use tabular figures.

## 4. Layout

Structure taken from gloriaha.com's opening, then reworked (references/README.md):

1. **Top bar:** wordmark (handle) left; view toggle and theme toggle right; the **sun** pinned top-right as the menu button.
2. **Hero, two columns:** left = "Hello, I'm ...", the headline (tagline), one intro sentence, utility row (role, location, live local time), "See the work" + "More about me". Right = **the roundel**: a circle of sky (Phaethon centred in it, 61% of the roundel: his limbs reach the gilt rim but never cover the lettering), an inscription ring ("Aim high · measure the wax · build · test · ship"), clouds and Phaethon at rest, with the rotating "scroll down" badge under it (wide screens only; on one column the roundel itself leads down).
3. **Chapter headings** (`ChapterHeading` in `Ornaments.tsx`): a gilt roman numeral on the predella's double gold rule, ending in a four-point star; the title sits below in large sentence-case Garamond, left-aligned with the content. Used for the home sections (I Selected work, II About, III Contact) and each case-study chapter. The numeral is part of the heading's accessible name.
4. **Work cards:** wide; screenshot 1.6 parts, panel 1 part (role and year, title, summary, headline number, stack, "Read the case study"). The screenshot sits uncropped on the dark `plate`; the card is one link; hover draws the gilt frame (gold outline, 5px offset), focus keeps the accent ring. Strongest project first.
5. **About:** the owner's words on the left; the Phaethon story as a pull quote and the skills list on the right.
6. **Contact:** "Fly toward it." + email (with Copy), GitHub, LinkedIn.
7. **Footer:** sun emblem and handle; Navigate; Elsewhere; image credit.

Rules: lines, not boxes (1px hairlines, 2px radius); no shadows; no uniform 3-column grids; 44px touch targets. On wide screens (`min-width: 60rem`), **on the home page in the interactive view only**, sections after the hero keep a right strip of 27vw clear (`.rail`) for Phaethon's fall. The strip is reserved before paint (`html.fall-room`, head script in `layout.tsx`) so nothing reflows when the effects load, and `ExperienceRoot` removes it the moment a visitor switches to the static view. Static, reduced-motion and no-JS visitors get the full width. Case studies use a 768px reading column with the meta strip (Role, Year, Duration, Stack) between gilt rules.

Nav: Work, About, Contact (+ Resume when the PDF exists). Same in the sun menu, the footer and on mobile.

Header controls: **Motion on/off** (the view toggle; accessible name "Motion (interactive view)", `aria-pressed`) and **theme** (glyph + label: half disc = Auto, sun = Light, crescent = Dark; name "Theme: ...").

## 5. The two views

Only the home page has an interactive view. Case studies are always calm reading pages, with no Motion toggle and no effects (owner's decision, 2026-12-07).

| Static view (`?mode=static`, reduced motion, save-data, no JS) | Interactive view (default when the device can)       |
| -------------------------------------------------------------- | ---------------------------------------------------- |
| Same page, same content, nothing moves                         | Loader on the first visit of a session               |
| Phaethon rests in the roundel                                  | Clouds part and Phaethon falls as you scroll         |
| No rotations                                                   | Inscription, sun rays and scroll badge rotate slowly |
| No lantern                                                     | A pool of light follows a fine pointer               |

The **Motion** button in the home page's top bar switches without a reload; the choice is remembered (`localStorage.mode`). Static visitors never download the effects chunk.

## 6. Motion

All motion is transform/opacity, one `requestAnimationFrame` per scroll frame. The core effects (fall, clouds, lantern, altimeter) use no library (`Effects`, 2 KiB gzip). On top of them, tier 1+ loads `enhance` (lenis smooth scroll, gsap scroll scenes, motion springs; 73 KiB) and tier 3 loads the WebGL sky (`Sky`, raw WebGL, 2 KiB; three.js + r3f until 2026-12-07). Both are lazy and come only in the interactive view; library roles are in [04-review-notes.md](04-review-notes.md).

| Moment         | What happens                                                                                                                                                                                                                                                                                             | Code                          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Loader         | `00 -> 100` counter in Garamond while a sun rises through fog; ends by flying the sun into the menu button                                                                                                                                                                                               | `Loader.tsx`, `lib/loader.ts` |
| Landing        | As the loader's sun lands, the headline and intro rise into place (`html.landing`, CSS `translate` + opacity). The only page-load motion; first visit per session only                                                                                                                                   | `Loader.tsx`, `globals.css`   |
| The fall       | Phaethon leaves the roundel (eased over the hero), then tumbles down the right strip with the whole page's scroll: sways, turns ~160°, grows to fit the strip. He trails the scroll slightly (`followStep`), fast scrolling adds a spin that dies away, and a slow CSS sway keeps him from hanging still | `Effects.tsx`, `lib/fall.ts`  |
| Clouds         | The roundel's clouds part left, right and down over the first half screen of scroll                                                                                                                                                                                                                      | `Effects.tsx`                 |
| Sun menu       | A disc of sunlight scales out from the sun; links rise in with a slight overshoot (`--spring`)                                                                                                                                                                                                           | CSS only                      |
| Lantern        | The page sits a shade darker except around the pointer (fine pointers only)                                                                                                                                                                                                                              | `Effects.tsx`                 |
| Press          | Buttons scale to 0.95 on press                                                                                                                                                                                                                                                                           | CSS                           |
| Theme change   | The new palette grows as a circle from the theme button (View Transitions); instant under reduced motion                                                                                                                                                                                                 | `ThemeToggle.tsx`             |
| Clock          | Split-flap tiles: a changed digit flips down once a minute (interactive view)                                                                                                                                                                                                                            | `LocalTime.tsx`, CSS          |
| Text roll      | Menu, footer and contact links roll up to a gilt copy on hover or keyboard focus                                                                                                                                                                                                                         | `Roll`, CSS only              |
| Ink-in         | The About quote inks in word by word as it scrolls in (colour only, muted to ink)                                                                                                                                                                                                                        | CSS scroll timeline           |
| Rail fill      | A case study's chapter rail fills in gold as each chapter is read                                                                                                                                                                                                                                        | CSS scroll timeline           |
| Type-cut       | A screenshot plate first appears set in gold glyphs, which fade to the picture; once per image per session, tier 2+                                                                                                                                                                                      | `TypeCut.tsx`, `typecut-run`  |
| Email chip     | "Email" chip; on click the address flips down into place with a Copy button                                                                                                                                                                                                                              | `EmailChip.tsx`               |
| Reduced motion | No loader, no fall, no rotation; instant state changes                                                                                                                                                                                                                                                   | CSS + view resolution         |

### Loader rules

Counter follows real progress (fonts, hero images decoded, `load`), never faster than a 1.6 s ease-out and never longer than **2.5 s**. Once per session (`sessionStorage.loaded`), skippable (Esc or Skip), home page only, interactive view only. The page is rendered underneath, so content is never delayed; CSS fades the overlay out after 3.2 s even if JavaScript fails. Decided before paint by the head script in `layout.tsx` (no flash).

## 7. Imagery and assets

| Asset               | Source and licence                                                                                                            | Files                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Phaethon            | Hendrick Goltzius after Cornelis van Haarlem, _Phaeton_ (The Four Disgracers), 1588. The Met, **CC0** (via Wikimedia Commons) | `public/art/phaethon-{480,800}.{avif,webp}` (18 / 56 KB AVIF) |
| Project screenshots | Owner's apps (Studify demo mode, ICA live app)                                                                                | `public/work/<slug>/` AVIF + WebP at 800 / 1600               |
| Textures            | Generated (SVG turbulence)                                                                                                    | `public/textures/`                                            |
| Social card         | Generated from the above                                                                                                      | `public/og.png` (1200x630)                                    |

Phaethon is one transparent image in iron-gall ink; the dark theme flips it to pale chalk lines with a CSS filter, so there is only one file to download. The cut-out was traced in code from the scan; a hand-masked cut-out in an image editor would sharpen the edges (same file names, drop-in).

## 8. Accessibility (non-negotiable)

WCAG 2.2 AA in both views and both themes; visible 2px `accent` focus ring; skip link; every action by keyboard (the sun menu is a native `<details>`; Esc closes it and returns focus); toggles use `aria-pressed`; decorative art is `aria-hidden` or `alt=""`; nothing conveyed by colour or motion alone.

## 9. Don't

Neon gradients, glow on text, emoji, uniform card grids, raw colours outside the tokens, motion without a reduced-motion path, text inside images, warm cream + serif + orange as a "look" without the story (the engraving and the sun are what make it ours; keep the light pages restrained: lapis links, vermilion only in the dark theme).

## 10. Changes in the 2026-11-30 polish pass

What changed after the first Renaissance build, and why. Revert point: git tag `pre-polish-2026-11-30` (plus a file copy in `C:/Portfolio/backups/pre-polish-2026-11-30`).

| Change                                                                              | Why                                                                                                                                                                    |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gilt section bands replaced by chapter headings (numeral + double rule + title)     | Three identical centred, tracked-out bands read as a template and broke onto two lines on phones. The heading keeps the predella rule and the star but drops the block |
| "Welcome" band removed from the hero                                                | It filled space; the greeting already welcomes                                                                                                                         |
| Right strip (27vw) only while the figure can fall                                   | In the static view the strip stayed empty, squeezed content to ~45% of a wide screen and cropped the screenshots                                                       |
| Labels in sentence-case Geist; mono only for aligned digits                         | Capitals + mono + slashes everywhere made the page feel machine-made rather than printed                                                                               |
| Screenshots uncropped on a dark plate; gilt frame on hover instead of a drop shadow | Cropping cut the apps' own UI mid-word; the "no shadows" rule                                                                                                          |
| Headline rises as the loader's sun lands; per-section fade-ups removed              | One orchestrated moment instead of the same fade on every section                                                                                                      |
| View toggle reads "Motion on/off"; theme toggle shows a glyph                       | "Interactive" and "Auto" did not say what they controlled                                                                                                              |
| Scroll badge moved under the roundel, wide screens only                             | It floated between the buttons and the roundel with no alignment                                                                                                       |
| Sun menu items lost their 01-04 numbers                                             | The nav is not a sequence                                                                                                                                              |

Considered and skipped: custom cursor (competes with the lantern), page transitions (JS weight), horizontal work gallery (hides content from keyboard users), a second display face.
