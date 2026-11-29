# 03 - Handoff

## State

Scaffold builds. Nothing committed or pushed. Placeholder content only (`[Your Name]`, `[Your Role]`).

## Before first push

1. Owner approves the first commit (suggested: `chore: scaffold Next.js static portfolio`). Commit `AGENTS.md` too (see review notes).
2. Confirm git author name/email (owner said "Icarus"; current git config differs).
3. GitHub: Settings > Pages > Source = **GitHub Actions**. Default branch must be `main`.

## Next: build step 1

1. `content/` folder + zod schema for a project (fields mirror the 4 sections) + loader using gray-matter.
2. `/work/[slug]` pages via `generateStaticParams` (and `dynamicParams = false`).
3. Reader Mode as a plain route (`/reader`), no JS needed.
4. One sample project file marked `[Placeholder]`; unit test for the schema.
5. Add lint, typecheck and test to the CI workflow before the deploy job.

## Housekeeping

- Playwright: install Chromium only (`pnpm exec playwright install chromium`).
- Remove deps still unused at launch.
