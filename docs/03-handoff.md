# 03 - Handoff

## State (2026-12-07)

- **Live:** https://icarusflew-se.github.io/IcarusFlew-SE-Portfolio/, deployed by GitHub Actions on push to `main`. Pull requests run the same checks without deploying. Settings > Pages > Source = **GitHub Actions**.
- **Design:** Renaissance direction ([DESIGN.md](DESIGN.md)): fresco / chiaroscuro themes, Cormorant Garamond, chapter headings on a gilt rule, wide work cards, the sun menu, Phaethon in the hero roundel.
- **Interactive view (home only):** sunrise loader, Phaethon falls down the right strip with weight, clouds part, lantern; tier 1+ adds smooth scroll, scroll scenes and pointer springs; tier 3 a raw-WebGL sky. Case studies are calm reading pages.
- **Content:** profile, About, skills, two case studies (Studify, ICA). Missing: availability, resume PDF, a third project ([05-content.md](05-content.md)).
- **Quality gate:** lint, typecheck, 42 unit tests, build, size budget, 32 browser tests (axe on every page, view and theme), Lighthouse (LCP, CLS, accessibility; TBT warns).
- **Textures and type art are baked:** edit `textures/*.svg` then `node scripts/bake-textures.mjs`; change the Phaethon art then `node scripts/bake-typecut.mjs`.

## Start here

```
pnpm install
pnpm dev        # http://localhost:3000
```

Manual checks, commands and where to edit: [07-developer-guide.md](07-developer-guide.md). Next work: [01-plan.md](01-plan.md).

## Still to do outside the code

- Check `og.png` with a link preview. Search Console is optional: GitHub Pages already serves `sitemap.xml`; add it only to see Google search data.
- After the first CI Lighthouse runs, set a real TBT budget in `lighthouserc.json`.
