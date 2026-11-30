# 03 - Handoff

## State (2026-11-30)

- Phases 0 and 1 built. Home page and `/work/[slug]/` render from `content/`. All content is `[Placeholder]`.
- Quality gate (local and CI): lint, typecheck, unit tests (vitest), build, accessibility + no-JS tests (Playwright + axe).
- Audit fixes applied: no broken image in the template, `http(s)`-only links, dark mode without JS, e2e tests.
- Last commit: scaffold only. Everything since is uncommitted.

## Before first push

1. Owner approves the commit(s). Suggested split:
   - `feat: content model, home and case-study pages`
   - `test: axe accessibility and no-JS e2e tests`
   - `docs: plan, architecture, references`
2. GitHub: Settings > Pages > Source = **GitHub Actions**. Default branch `main`.

## Next (phase 1b, owner input needed)

1. Fill `content/profile.md`: name, role, tagline, real email, links, about.
2. Write 3-4 case studies (copy `project-one.md`, rules in `05-content.md`). Delete `project-one.md` after.
3. Add `public/resume.pdf` and uncomment `resume` in `profile.md`.
4. Then P1: theme toggle (writes `localStorage.theme`; the head script and CSS already handle it), styled 404, Open Graph image.

## Then phase 2

Canvas shell in the root layout, capability tier detection into the zustand store, JS size budget in CI.

## Every change

Run `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` before committing. New page routes are covered by e2e automatically only if they are project pages; add other routes to `e2e/a11y.e2e.ts`.
