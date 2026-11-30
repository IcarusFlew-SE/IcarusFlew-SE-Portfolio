# Design

Last updated: 2026-11-30. What we build and why: [PRD.md](PRD.md). Prototype: [references/portfolio-direction-board.html](references/portfolio-direction-board.html).

## 1. Principles

1. **Content first, effects second.** Every effect sits on top of readable HTML and can be turned off.
2. **Cold, precise, calm.** An icy palette, thin lines, few colours. Motion is fluid, never noisy.
3. **One metaphor, one material.** The interactive view is a workspace you can play with (section 5). All motion uses one spring model, so the whole site feels like one thing.
4. **Show, don't decorate.** Motion and 3D must explain something or invite play, not just fill space.

## 2. Colour

> **Provisional.** The palette below is in the code now but may change. Because every colour is a token, a new palette is a one-file change (`src/app/globals.css`) plus updating this section and re-running the contrast checks (`pnpm e2e`).

### Core palette

| Name             | Hex       | Role                                                  |
| ---------------- | --------- | ----------------------------------------------------- |
| **Black Ice**    | `#101B23` | Dark background, light-theme text                     |
| **Frost**        | `#CCEBED` | Light background, dark-theme text                     |
| **Glacial Mint** | `#98E2C6` | Detail and contrast: highlights, active states, focus |

Every other colour is a mix of these three. No new hues.

### Theme tokens (`src/app/globals.css`)

Use the token class, never a raw colour: `bg-paper`, `bg-surface`, `text-ink`, `border-line`, `text-accent`.

| Token     | Light theme                      | Dark theme              | Use for                           |
| --------- | -------------------------------- | ----------------------- | --------------------------------- |
| `paper`   | Frost `#CCEBED`                  | Black Ice `#101B23`     | Page background                   |
| `surface` | `#E3F4F5` (Frost + white)        | `#1D2A31` (Ice + Frost) | Panels, cards, raised areas       |
| `ink`     | Black Ice                        | Frost                   | Text                              |
| `line`    | `#94ADB0`                        | `#3F4F56`               | 1px hairlines (decorative)        |
| `accent`  | Deep mint `#40615C` (Mint + Ice) | Glacial Mint            | Links, labels, focus ring, active |

Text selection is Glacial Mint with Black Ice text in both themes.

### Contrast (checked)

| Pair                                    | Ratio  | OK for                |
| --------------------------------------- | ------ | --------------------- |
| Black Ice on Frost / Frost on Black Ice | 13.9:1 | All text              |
| Glacial Mint on Black Ice               | 11.7:1 | All text              |
| Deep mint on Frost                      | 5.4:1  | All text              |
| Black Ice on Glacial Mint               | 11.7:1 | Text on mint fills    |
| Glacial Mint on Frost                   | 1.2:1  | **Never** - invisible |

Rule: in the light theme, pure Glacial Mint is only a **fill** behind Black Ice text (selection, active node, highlight). Text-coloured mint is always `accent`.

## 3. Typography

| Role    | Font             | Use                                               |
| ------- | ---------------- | ------------------------------------------------- |
| Display | Instrument Serif | Name, section titles, project titles, big numbers |
| Body    | Geist            | Paragraphs, buttons                               |
| Mono    | Geist Mono       | Tags (`SYNC`), labels, metadata, dates            |

Big contrast in size: hero 48-60px, section titles 30px, body 16-18px, labels 12px mono. Numbers use tabular figures.

## 4. Layout and shape

- **Lines, not boxes.** 1px hairlines separate things. Corner radius 2px. No shadows except the "pressed" offset on active nodes.
- Reading width about 768px (`max-w-3xl`); the interactive workspace can go full width.
- Project **cards with large thumbnails**, placed as a 1-2 column staggered list with the lead project biggest. **No uniform 3-column card grids.**
- Touch targets at least 44px. Mobile: thumb bar (Prev / Open / Next) for the workspace; inspector becomes a bottom sheet.

### Presentation rules (owner constraints)

1. **Strong hierarchy.** Clear headings, generous spacing, large thumbnails. In 5 seconds a visitor knows what you do and can open your best project.
2. **Tight curation.** 3-4 projects, strongest first. Unfinished work shows as "Coming soon" or not at all.
3. **Short case studies.** Brief/goal, what you built, your role, outcome. No fluff. Meta strip at the top: Role, Year, Duration, Stack.
4. **Simple navigation.** 3-4 items max (Work, About, Contact, Resume). Same on desktop and mobile; no hidden mega-menus.
5. **Fast.** Every rule here must hold the performance budget (PRD section 6).

### Card anatomy (from mattfredette.com)

Category eyebrow (mono, e.g. `SYNC` / "Backend") -> title -> one-line, outcome-led summary -> large thumbnail -> one link. Whole card is one link target; no nested buttons.

### Hero (from chofichang.com, mattfredette.com)

One positioning sentence + a small utility row: location, availability, local time. Nothing else above the work.

## 5. The two views

| Static view                                     | Interactive view                                         |
| ----------------------------------------------- | -------------------------------------------------------- |
| Plain sections: hero, work list, about, contact | Hub with project nodes on a faint grid                   |
| Links go to `/work/<name>/`                     | Hover/focus a node: it leans toward you, preview updates |
| No motion                                       | `Enter` opens a slide-over case study; `Esc` closes      |
| Same content, same tokens                       | Arrow keys move between nodes; `Cmd+K` search (later)    |

Switch: **Interactive view** button in the header (pressed = interactive).

### Interaction model (reference: [shelbykho.com](https://shelbykho.com/))

Shelby Kho's site turns the whole portfolio into one hand-drawn desk you can play with. We copy **how it works**, not how it looks (colour and art style are decided separately).

| What it does there                                                            | What it becomes here                                                                                                  |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **One metaphor for everything:** the site _is_ a desk                         | The site _is_ a workspace: the hub is you, the nodes are projects. Every label and message uses that language         |
| **Objects you can move:** drag items around the desk                          | Nodes can be dragged; neighbours and lines react on the shared spring                                                 |
| **A way back:** "Reset Desk" button                                           | "Reset workspace" button returns nodes to their places (also by keyboard)                                             |
| **The play is hinted:** "1 of 3, click the circles, for a surprise!"          | One short hint line ("Drag a node, or press an arrow key"); a counter for hidden extras                               |
| **A guide character:** MINICOM talks to you on the desk                       | Optional guide note on first visit explaining the workspace; plain text, closes with `Esc`, never returns once closed |
| **Loading in the metaphor's voice:** "Getting Shelby's desk ready."           | "Setting up the workspace." while the interactive view loads (static view stays visible underneath)                   |
| **Small surprises:** clickable extras, a separate minigame                    | 1-3 easter eggs that reward exploring; never required to reach content                                                |
| **Plain exit to the essentials:** name, role and email always visible as text | Name, role, contact and the view toggle stay in plain HTML in the header                                              |
| **Personality in copy:** "Desk last tidied Oct 2026"                          | Footer line in the same voice (e.g. "Workspace last rearranged <date>")                                               |

What we do **better** than the reference:

- Every project keeps a real URL (`/work/<name>/`). The reference has no project pages, so its work cannot be linked or found by search.
- Dragging always has a keyboard path (select a node, move with arrow keys) and a reset; reduced motion turns dragging into instant moves.

## 6. Motion

One spring model (stiffness, damping, mass) in one file, used by every moving part.

| Interaction    | Motion                                       | Why                                     |
| -------------- | -------------------------------------------- | --------------------------------------- |
| Press          | 90 ms ease-out, scale 0.96                   | Confirms the input instantly            |
| Node lean      | Spring, damping ratio about 0.7, lean 12%    | Feels physical; targets never run away  |
| Slide-over     | Spring, slight overshoot, about 420 ms       | Keeps the link to the node it came from |
| Depth scroll   | Tied to scroll position, no easing           | Fluid because your input is fluid       |
| Loader (later) | 2.5 s max, skippable, once per session       | Content is already in the HTML          |
| Reduced motion | No springs, no travel; instant state changes | Same content, no movement               |

### Motion vocabulary (from our prototype, `references/portfolio-direction-board.html`)

Use these three forms; nothing else. Port the behaviour, not the sample content.

| Form                | What it is                                                                                             | Used for                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| **Graph**           | Nodes spring from off-screen to their places, then spokes draw from the hub; hub has a slow pulse ring | Loader, workspace, architecture diagrams (pulses travel along edges) |
| **Ink**             | A soft blob follows the pointer on a spring, leaves a short trail; clicks drop ripple rings            | Pointer-trail "water", loader variant, hover fields                  |
| **Intuitive pulls** | Nodes and buttons lean toward a nearby pointer (proximity pull) on the shared spring                   | Node lean, call-to-action buttons                                    |

### Loader spec (from chofichang.com + prototype "graph assembles")

- Big counter `00 -> 100` in display type, plus the graph assembling behind it; ends on the workspace's first frame (nothing thrown away).
- Max 2.5 s, `Skip` button + `Esc`, once per session. The static HTML is already painted underneath, so the loader never delays content (LCP).
- Reduced motion: no loader.

Library roles: lenis = smooth scroll, gsap = scroll timelines, motion = springs and transitions, zustand = shared state, three/r3f = the one canvas.

## 7. Depth, water and 3D

- **Atmosphere (later):** one fog + depth shader behind the content; scroll moves the camera, the pointer disturbs it. Numbered chapter marker on the right edge. Fallback: a still Black Ice-to-Frost gradient.
- **Water:** pointer-trail ripple, tried in 2D canvas first; WebGL only if 2D looks flat.
- **3D hero:** one object built from code (no model files), tinted with the palette, reacting to scroll.
- Rules: one canvas, `aria-hidden`, loaded after first paint, top capability tier only, paused when off screen.

## 8. Accessibility (non-negotiable)

Visible 2px `accent` focus ring; skip link; every action by keyboard; `aria-pressed` on toggles; nothing conveyed by colour or motion alone; axe passes in both views and themes.

## 9. Don't

Neon gradients, glow on text, emoji decoration, uniform card grids, colours outside the palette, motion without a reduced-motion path, text inside the canvas.
