# Product Requirements (PRD)

Last updated: 2026-11-30. Owner: IcarusFlew-SE. How it looks: [DESIGN.md](DESIGN.md). Build order: [01-plan.md](01-plan.md).

## 1. Summary

A personal software-engineering portfolio on GitHub Pages. It has **two views of the same content**:

- **Static view** - plain, fast pages for getting information quickly. Works everywhere, even without JavaScript.
- **Interactive view** - the primary experience: fluid motion, a node workspace, depth and 3D. Fun to explore.

Visitors switch between them with one button, without a page reload.

## 2. Goal

Prove engineering skill **within 30 seconds**, and reward people who stay to explore.

## 3. Who it is for

| Visitor                       | Wants                                    | Served by                                         |
| ----------------------------- | ---------------------------------------- | ------------------------------------------------- |
| Recruiter / hiring manager    | Name, role, best work, contact - fast    | Static view, `?mode=static` link, resume          |
| Engineer / tech lead          | How I think: problems, trade-offs, proof | Case-study pages (4 sections)                     |
| Curious visitor / peer        | Something memorable                      | Interactive view                                  |
| Keyboard / screen-reader user | Everything, with no barriers             | Both views meet WCAG 2.2 AA; static view is plain |

## 4. Scope

### Must have (launch)

1. Hero: name, role, one-sentence tagline.
2. 3-4 flagship projects, strongest first, each as a card with a large thumbnail. Each case study opens with a meta strip (Role, Year, Duration, Stack) and has four parts: **Problem & Constraints, Architecture & Trade-offs, Interactive Proof, Measured Outcome.**
3. One page per project (`/work/<name>/`) that works without JavaScript.
4. Short About (2-3 paragraphs) and Contact (email, GitHub, optional LinkedIn).
5. Static/interactive toggle; choice remembered; `?mode=static` link.
6. Interactive view: node workspace (projects as nodes around a hub), live preview, slide-over case study.
7. Light and dark themes from the three-colour palette.

### Should have

Resume PDF, theme toggle, styled 404 page, social preview image, smooth scroll, one spring model across all motion.

### Later (after launch, if budgets allow)

Atmosphere layer (fog + depth shader), pointer-trail water, one procedural 3D hero object, interactive proof per project, intro loader (2.5 s max, skippable).

### Won't do

Backend, CMS, contact form, blog, analytics, loaded 3D models, physics, 3D navigation that hides content, full fluid simulation in v1.

## 5. Functional requirements

| ID  | Requirement                                                                                          |
| --- | ---------------------------------------------------------------------------------------------------- |
| F1  | All content comes from `content/*.md`. The build fails with a clear message if a file is invalid.    |
| F2  | Every number shown has a private `source`. No source, no number.                                     |
| F3  | Links in content must be `http(s)`.                                                                  |
| F4  | Start view: URL `?mode=` first, then the saved choice, then the device default.                      |
| F5  | Device default: interactive, unless reduced motion, data saver, or no JavaScript (then static).      |
| F6  | Interactive view loads after the static view has painted. Static visitors download none of its code. |
| F7  | Effects scale with device capability (tiers 0-3). Every effect has a non-moving fallback.            |
| F8  | Every interactive action works by keyboard. `Esc` closes overlays and returns focus.                 |
| F9  | Navigation has at most 4 items (Work, About, Contact, Resume), identical on desktop and mobile.      |
| F10 | Each project has a thumbnail with alt text, pre-sized (static hosting cannot resize images).         |

## 6. Quality requirements

| Area          | Requirement                                                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Accessibility | WCAG 2.2 AA in both views and both themes; 44px touch targets; visible focus; reduced motion = no travel                                |
| Images        | Thumbnails pre-exported as AVIF/WebP at 2 widths, explicit width/height (no layout shift), lazy-loaded below the fold, lead image eager |
| Motion cost   | Animations use transform/opacity only; canvas paused off-screen; loader never delays content                                            |
| Performance   | Core Web Vitals "good" on a mid-range phone: LCP < 2.5 s, INP < 200 ms, CLS < 0.1                                                       |
| Weight        | Static view JS stays under a budget enforced in CI (baseline to be recorded)                                                            |
| Honesty       | No invented content or metrics; no confidential details                                                                                 |
| Reliability   | CI must pass lint, typecheck, unit tests, build and browser tests before any deploy                                                     |

## 7. Constraints

- Static hosting only (GitHub Pages): no server, API routes or runtime image resizing.
- Stack: Next.js (static export), TypeScript strict, Tailwind v4, pnpm, Node 26 LTS.
- One WebGL canvas at most, hidden from screen readers.

## 8. Success = launch checklist

1. All "Must have" items done with real content.
2. All CI checks green; axe passes on every page, view and theme.
3. Works with JavaScript off and with reduced motion on.
4. Core Web Vitals targets met on a real mid-range Android phone.

## 9. Open decisions

Which 3-4 projects and their real numbers; tagline and about copy; full fluid sim later or never; custom domain.
