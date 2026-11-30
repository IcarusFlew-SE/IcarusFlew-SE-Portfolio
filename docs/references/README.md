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

## Reference sites (researched 2026-11-30)

Text-only fetch: layout and code were not visible, so visual notes are limited. Check in a browser with DevTools.

| Site               | What it is                                                       | Take                                                                                                                                                                | Avoid                                                                |
| ------------------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| mont-fort.com      | Corporate site (commodity trading), built with Astro             | Numbered chapters (01-04) as the scroll story; one big statement, then short copy; overlay menu + in-page anchors + real routes for deep pages; small stat callouts | Obfuscated email (hurts screen readers)                              |
| brittanychiang.com | Frontend engineer, Next.js + Tailwind                            | Skip link; name, role, one-liner; experience timeline with stack tags; project fields (title, description, stack, image, link); resume link; descriptive alt text   | Uniform card list look                                               |
| bruno-simon.com    | Creative developer, drivable 3D world (three.js, Rapier physics) | 3D _is_ the proof of skill; quality toggle, renderer toggle, keyboard/touch/gamepad maps; text stays readable in overlays                                           | Content you must "drive" to find - fails a 30-second recruiter visit |
| rauno.me           | Interaction designer                                             | Very short index; tiny, precise micro-interactions (click-to-copy email with "Copied" state); old versions kept as archives                                         | Image-only links without alt text                                    |
| lusion.co          | 3D web studio                                                    | One-line hero, project tags (`web - 3d - animation`), strong contact block at the end                                                                               | Heavy reel/sound; mystery counters                                   |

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
