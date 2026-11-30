# References

| File                             | What it is                                                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `portfolio-direction-board.html` | Owner's wireframe prototype (copy of the claude.ai artifact). Sample content only, do not ship. Open it in a browser. |
| This file                        | Research notes: what the reference sites do, and what we take from them                                               |

## The direction board in one page

Four stages, each a live prototype:

1. **Loader** - three variants (boot log, ink, graph assembles). Leaning: graph assembles, under 2.5 s, skippable, once per session; its last frame is the workspace's first frame.
2. **Workspace (home)** - a hub with 3-4 project nodes. Pointer near a node: it leans on a spring and the side preview switches (tag, name, one-liner, architecture diagram, outcome numbers). Enter opens a slide-over inspector with the full case study. Arrow keys move between nodes, `Esc` closes and returns focus, `R` = Reader Mode (flat list), `Cmd+K` = search. Mobile: Prev / Open / Next thumb bar; inspector becomes a bottom sheet.
3. **Case study (depth scroll)** - the four chapters sit on a Z axis; scroll moves the camera through them. A chapter rail on the left. Reduced motion turns it into a plain stack.
4. **Motion lab** - one spring model (stiffness, damping, mass) drives node lean, slide-over and proximity pull. Motion table: press 90 ms scale .96; node lean spring damping ratio ~.7; slide-over spring 420 ms slight overshoot; depth scroll linked to scroll with no easing; reduced motion = instant.

Technique note: the board uses 2D canvas, SVG and CSS transforms only. **None of it needs three.js.**

## Current direction (2026-11-30)

The node-graph workspace from the direction board was replaced by the Renaissance design in `../DESIGN.md`. The board stays as a record of the motion and loader research.

| Source                                               | What we took                                                                                                                                                                                                                                                                                                                                                      | What we changed                                                                                                                                                                                                                                                                     |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| gloriaha.com (product designer, Webflow)             | The opening's structure: bordered top bar, a small "WELCOME" band, a greeting, a big positioning line, a short paragraph and an about link; a large emblem on the right circled by rotating words; a circular "scroll down" badge; full-width section-title bars; wide cards (image left, text panel and button right); footer with emblem, Navigation and Social | Neon yellow and a starburst logo become gold leaf and a roundel of sky; the rotating adverbs become an inscription ("Aim high · measure the wax · ..."); the emblem holds Phaethon, who falls out of it as you scroll; the whole card is one link instead of a button inside a card |
| Hendrick Goltzius, _The Four Disgracers_ (1588)      | The roundel format (a circular print with an inscription around a falling figure) and the figure itself (_Phaeton_, The Met, CC0)                                                                                                                                                                                                                                 | Cut out, recoloured in iron-gall ink (light) and chalk (dark)                                                                                                                                                                                                                       |
| Bruegel (after), _Landscape with the Fall of Icarus_ | Tried as a full-bleed painted hero with a cursor lantern (prototype rounds 1-3)                                                                                                                                                                                                                                                                                   | Dropped by the owner in favour of the single falling figure; the lantern idea stayed                                                                                                                                                                                                |
| chofichang.com                                       | Percentage-counter loader; playful closer ("You've scrolled 0.000km")                                                                                                                                                                                                                                                                                             | Counter rises with a sun that flies into the menu button; closer: "Phaethon has fallen N m"                                                                                                                                                                                         |

## Reference sites (researched 2026-11-30)

Text-only fetch: layout and code were not visible, so visual notes are limited. Check in a browser with DevTools.

| Site                           | What it is                                                       | Take                                                                                                                                                                                                                                                       | Avoid                                                                |
| ------------------------------ | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| mont-fort.com                  | Corporate site (commodity trading), built with Astro             | Numbered chapters (01-04) as the scroll story; one big statement, then short copy; overlay menu + in-page anchors + real routes for deep pages; small stat callouts                                                                                        | Obfuscated email (hurts screen readers)                              |
| brittanychiang.com             | Frontend engineer, Next.js + Tailwind                            | Skip link; name, role, one-liner; experience timeline with stack tags; project fields (title, description, stack, image, link); resume link; descriptive alt text                                                                                          | Uniform card list look                                               |
| bruno-simon.com                | Creative developer, drivable 3D world (three.js, Rapier physics) | 3D _is_ the proof of skill; quality toggle, renderer toggle, keyboard/touch/gamepad maps; text stays readable in overlays                                                                                                                                  | Content you must "drive" to find - fails a 30-second recruiter visit |
| rauno.me                       | Interaction designer                                             | Very short index; tiny, precise micro-interactions (click-to-copy email with "Copied" state); old versions kept as archives                                                                                                                                | Image-only links without alt text                                    |
| lusion.co                      | 3D web studio                                                    | One-line hero, project tags (`web - 3d - animation`), strong contact block at the end                                                                                                                                                                      | Heavy reel/sound; mystery counters                                   |
| shelbykho.com                  | Product designer + illustrator; built in Framer, hand-drawn art  | One metaphor (a desk) holds the whole site; labelled controls (Reset Desk); a hinted easter egg ("1 of 3, click the circles"); playful guide character; plain email beside the toy                                                                         | No project pages or URLs: work is not linkable or findable by search |
| chofichang.com                 | Product designer; hand-coded                                     | Percentage-counter loader (`0%`); single-column stacked work (title, one-line tagline, image); hero utility row (location, "Open to work", local time); playful closer ("You've scrolled 0.000km"); case study opens with Role/Year/Scope/Platform strip   | Qualitative outcomes only, no numbers                                |
| mattfredette.com               | Product designer; static/markdown site                           | Card anatomy: caps category tag, title, one-line description, link; "Coming Soon" label; 4-item nav with anchors; case study: meta strip (Year, Duration, Role), Problem -> Solution -> Research -> Testing -> Results with real numbers -> Final thoughts | -                                                                    |
| chaachiedesigns.framer.website | Product designer; Framer                                         | One positioning sentence as hero; work grouped by category, best first; 2-item nav (Resume, About); one-line footer CTA                                                                                                                                    | Project links not crawlable in the fetch                             |

### shelbykho.com in more detail (researched 2026-11-30, text only)

- **Build:** Framer (stated on the page). Two pages only: `/` and `/about`. Awwwards Honorable Mention, CSS Design Awards.
- **Home:** nav (Work, About, Contact anchor) -> loading line "Getting Shelby's desk ready." -> draggable hand-drawn desk with a Reset button -> h1 "Shelby Kho; product designer & illustrator from Indonesia, currently based in New York." -> guide character MINICOM -> contact email -> awards and a link to a tidy-up minigame.
- **Voice:** personal, playful, one metaphor carried through every line ("Desk last tidied Oct 2026").
- **About:** essay-style; credibility from concrete process facts ("~90 hours of drawing").
- **Not visible in a text fetch:** colours, fonts, motion, keyboard support for dragging, reduced-motion handling.

**What we take:**

1. **One metaphor end to end.** Ours is the node workspace; name it and keep its language consistent (labels, loading line, empty states).
2. **Every toy has a visible control and a way back:** "Reset" for anything draggable, the view toggle for the whole experience.
3. **Hint the play.** A short line tells visitors what they can do ("Move near a node"), so fun is found, not hidden.
4. **A small guide voice** (optional) can explain the workspace on first visit; must be dismissible and plain text.
5. **Keep what it lacks:** our case studies stay real URLs (`/work/<name>/`), so the fun view never hides the work.
6. **Credibility from specifics:** awards, real numbers with sources, and honest process notes.

## Patterns shared by the best ones

1. One hook sentence first, then short supporting copy.
2. Numbered chapters as the scroll narrative.
3. Simple navigation: anchors on the page, real URLs for deep pages.
4. All content readable as HTML, never only inside a canvas.
5. Projects as consistent records: tag, title, one-liner, stack, outcome.
6. A clear contact step at the end (email, GitHub, resume).
7. One or two small, crafted micro-interactions carry the personality.

## Is three.js (3D meshes) appropriate?

**Yes, but for one job, and not for navigation or content.**

| Use                                                          | Verdict                                                 | Why                                                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| One procedural hero object (built from code, no model files) | Use (phase 6)                                           | Shows WebGL skill; small download; reacts to scroll from the shared store            |
| Pointer-trail water                                          | Try 2D canvas first; WebGL shader only if 2D looks flat | The board's ink loader already works in 2D canvas                                    |
| Node workspace, inspector, depth scroll                      | No 3D library                                           | DOM + CSS transforms + springs do it, stay accessible and keyboard friendly          |
| Loaded `.glb` models, physics, 3D navigation                 | Skip                                                    | Large downloads, slower first visit; it is Bruno Simon's niche, not this site's goal |

Rules if used: one canvas in the root layout, `aria-hidden`, loaded after first paint, only at the top capability tier, paused when off screen or tab hidden, static fallback underneath.
