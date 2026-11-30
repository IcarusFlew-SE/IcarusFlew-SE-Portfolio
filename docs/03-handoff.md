# 03 - Handoff

## State (2026-11-30)

- Static view: home + `/work/[slug]/` from `content/`. Works with JS off.
- Interactive view: scaffold (name, tagline, project nodes). Header toggle switches views with no reload.
- Content: profile partly real; tagline, about and projects still `[Placeholder]`.
- Quality gate: lint, typecheck, 13 unit tests, build, 10 browser tests (axe both views and themes, no-JS, toggle).

## Try it yourself

```
pnpm dev                       # http://localhost:3000, live reload while you edit content/
```

| Check                | How                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Toggle               | Click **Interactive view** in the header. Content swaps instantly, no reload. Reload: your choice is kept.          |
| Shareable plain link | Open `http://localhost:3000/?mode=static`                                                                           |
| Reduced motion       | DevTools > `Ctrl+Shift+P` > "Emulate CSS prefers-reduced-motion: reduce" > reload: starts in the static view        |
| Dark mode            | DevTools > `Ctrl+Shift+P` > "Emulate CSS prefers-color-scheme: dark"                                                |
| No JavaScript        | DevTools > `Ctrl+Shift+P` > "Disable JavaScript" > reload: static view, no toggle, links work                       |
| Phone                | DevTools device toolbar (`Ctrl+Shift+M`), or open the Network URL that `pnpm dev` prints on your phone (same Wi-Fi) |
| Keyboard             | `Tab` from the top: skip link, then nav, then toggle; `Enter`/`Space` toggles                                       |
| Reset saved choice   | DevTools > Application > Local Storage > delete `mode`                                                              |
| Exactly what ships   | `pnpm build && pnpm exec serve out` then open http://localhost:3000                                                 |
| Full gate            | `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e`                                                |

## Plan (in order)

1. **Content P0** (owner, in parallel with 2-3). Tagline, about, 3-4 projects. Rules: `05-content.md`.
2. **Workspace layout (phase 2b).** In `DynamicView`: hub + project nodes, side preview on hover/focus, arrow-key navigation, hint line, reset button (interaction model: `DESIGN.md` section 5). DOM + CSS only, no libraries yet. Done when: keyboard and mouse both work, axe passes, reduced motion = no movement.
3. **Spring model + inspector (phase 3).** One spring config (`src/lib/motion.ts`), node lean, slide-over inspector that shows the case study and links to `/work/[slug]/`. `Esc` closes and returns focus.
4. **Cards + thumbnails (done 2026-11-30).** Added `thumbnail` (+ alt) and `duration` to the project schema; render home cards and the case-study meta strip (DESIGN.md section 4).
5. **JS budget in CI.** Fail the build if the static view's JS grows past a set size; record the baseline first.
6. Then scroll store + Lenis, atmosphere layer, water, 3D hero (see `01-plan.md`).

Recommendations:

- Build each piece behind the toggle; the static view must never change because of interactive work.
- Write the e2e test for a feature in the same change as the feature.
- Port behaviour from `docs/references/portfolio-direction-board.html`, never its sample content.

## Before deploying

GitHub: Settings > Pages > Source = **GitHub Actions**. Default branch `main`.
