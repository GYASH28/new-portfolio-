# Field Notes — Live Notebook

Active development and automatic preview deployment: `companion/living-guide`.

- Preview: https://field-notes-living-guide.onrender.com/
- Production: https://yash-ganesh-portfolio-new.onrender.com/ (main; promote only after approval).
- Build: `bash build.sh && node scripts/check-prerender.cjs`. Render serves `site/`.
- The site has native scroll, pinned narrative scenes, an editorial home, a four-world exhibition using original ray-traced artwork, 13 project records, and a local grounded portfolio guide.
- Canonical routes are real paths; legacy hash routes and /work aliases remain compatible.

## Structure
- index.html, app.js, data.js: shell, routing, view rendering, motion, project registry.
- styles.css, immersive.css, src/editorial.css: shared layout and editorial layers.
- src/hero-scroll.*: scroll narrative; src/worlds.*, src/atlas.css: spatial project worlds.
- src/guide*.mjs, src/guide.css: companion, actions, local knowledge and interaction.
- assets/avatar/* and src/avatar.mjs: protected original avatar.
- art/worlds, scripts/render-worlds.py: original scene authoring.
- tests/, .github/workflows/: verification. See AUDIT.md and docs/verification.md for limitations.

Do not reintroduce viewport or portrait fisheye effects. Preserve native scrolling and reduced motion. Do not remove compatibility fallbacks without proving they are unreachable. Use the active branch, not earlier cinematic or companion previews.
