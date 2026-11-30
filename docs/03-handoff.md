# 03 - Handoff

## State (2026-11-30)

- **Design:** Renaissance redesign shipped (DESIGN.md): fresco / chiaroscuro themes on a plaster texture, Cormorant Garamond, chapter headings on a gilt double rule (2026-11-30 polish, DESIGN.md section 10), wide work cards, the sun menu, Phaethon in the hero roundel.
- **Interactive view:** sunrise loader (first visit per session), Phaethon falls down the right strip as you scroll, clouds part, a lantern follows the pointer. Static view = same page, nothing moves.
- **Content:** profile, About, skills and two case studies (Studify, ICA) are real. Missing: location, availability, resume PDF, a third project.
- **Quality gate:** lint, typecheck, 25 unit tests, build, size budget, 17 browser tests (axe on every page, view and theme; no-JS; toggle; loader; fall; menu; theme).

## Try it yourself

```
pnpm dev                       # http://localhost:3000, live reload while you edit content/
```

| Check                | How                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Toggle               | Click **Interactive** in the header: the fall, lantern and rotations stop; click again to bring them back. No reload.     |
| Shareable plain link | Open `http://localhost:3000/?mode=static`                                                                                 |
| Reduced motion       | DevTools > `Ctrl+Shift+P` > "Emulate CSS prefers-reduced-motion: reduce" > reload: starts in the static view              |
| Dark mode            | DevTools > `Ctrl+Shift+P` > "Emulate CSS prefers-color-scheme: dark"                                                      |
| No JavaScript        | DevTools > `Ctrl+Shift+P` > "Disable JavaScript" > reload: static view, no toggle, links work                             |
| Phone                | DevTools device toolbar (`Ctrl+Shift+M`), or open the Network URL that `pnpm dev` prints on your phone (same Wi-Fi)       |
| Keyboard             | `Tab`: skip link, wordmark, toggles, sun menu (`Enter` opens, `Esc` closes), then content                                 |
| Reset saved choices  | DevTools > Application > Local Storage: delete `mode` / `theme`; Session Storage: delete `loaded` to see the loader again |
| Exactly what ships   | `pnpm build && pnpm exec serve out` then open http://localhost:3000                                                       |
| Size budget          | `pnpm build && pnpm size`                                                                                                 |
| Full gate            | `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm size && pnpm e2e`                                         |

## Plan (in order)

1. **Owner content:** `location`, `availability`, `public/resume.pdf`, one or two more projects (`05-content.md`, "Still needed").
2. **Real-phone pass (phase 3):** one mid-range Android phone; check the fall stays smooth, LCP < 2.5 s, INP < 200 ms; log results in `docs/`. Add Lighthouse CI.
3. **Deploy:** push `main`, Settings > Pages > Source = GitHub Actions; check `og.png` with a link preview.
4. **Polish (phase 5):** hand-masked Phaethon cut-out; styled 404 page in the same voice ("Phaethon fell off the map"); chapter rail on case studies.

Recommendations:

- Build each piece behind the toggle; the static view must never change because of interactive work.
- Write the e2e test for a feature in the same change as the feature.
- Keep motion transform/opacity only and inside `Effects` (lazy chunk); check `pnpm size` after any new dependency.

## Before deploying

GitHub: Settings > Pages > Source = **GitHub Actions**. Default branch `main`.
