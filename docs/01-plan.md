# 01 - Plan

What and why: [PRD.md](PRD.md). Look and motion: [DESIGN.md](DESIGN.md). This file is the build order only.

## Build order and status

Content and core features first; interaction is layered on top. Each phase ships working and tested, with the static view untouched, before the next starts.

| #   | Phase                                                                          | Status              |
| --- | ------------------------------------------------------------------------------ | ------------------- |
| 0   | Scaffold + deploy pipeline (CI: lint, typecheck, test, build, e2e)             | Done                |
| 1   | Tokens, content schema, static home, `/work/<name>/` pages                     | Done (placeholders) |
| 1b  | Real content (PRD "Must have" 1-4)                                             | In progress (owner) |
| 2a  | View shell: static/interactive toggle, capability tiers (static = Reader Mode) | Done                |
| 2b  | Workspace layout in the interactive view, JS size budget in CI                 | **Next**            |
| 3   | Spring model, node lean, slide-over inspector                                  | -                   |
| 4   | Smooth scroll + shared scroll/velocity store                                   | -                   |
| 5   | Canvas shell + atmosphere layer (fog + depth shader, chapter marker)           | -                   |
| 6   | Pointer-trail water (shares the atmosphere shader)                             | -                   |
| 7   | Procedural 3D hero object                                                      | -                   |
| 8   | Interactive proof per project                                                  | -                   |
| 9   | Loader                                                                         | Later               |
| 10  | Performance + accessibility pass on a real phone, Lighthouse CI                | Before launch       |
