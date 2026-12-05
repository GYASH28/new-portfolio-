# Field Notes — portfolio

A static, dependency-light creative portfolio. Production publishes the generated `site/` directory; do not edit generated files directly.

## Repository map

| Location | Purpose |
| --- | --- |
| `index.html` | HTML shell, navigation and global overlays |
| `app.js` | Client routing, views, shared animation scheduler and interactions |
| `data.js` | Authentic project content and registry |
| `styles.css`, `immersive.css` | Shared tokens, layout and visual foundations |
| `src/` | Feature-specific styles and scripts: worlds, pacing, motion, companion, transitions, intro |
| `assets/` | Protected approved media, fonts, avatar and project evidence |
| `build.sh`, `build-routes.cjs`, `scripts/` | Static build, generated routes, metadata and social images |
| `tests/` | Model, browser, visual, route and performance regressions |
| `docs/` | Audit notes and verification evidence |
| `.github/workflows/` | CI quality gates |

## Local development

```sh
bash build.sh
python3 -m http.server 4173 --directory site
```

## Verification

```sh
node tests/animorio-motion.mjs
bash build.sh
node tests/repository-integrity.mjs
npm install --no-save --no-package-lock playwright@1.51.1 @axe-core/playwright@4.10.2
npx playwright install chromium firefox webkit
# With the local server running:
node tests/animorio-browser.mjs
node tests/animorio-visual.mjs
node tests/run.mjs
node tests/upgrade.mjs
```

The integrity test validates the generated route shells, local HTML/CSS URLs and sitemap. Set `PROTECTED_BASE` to an approved commit to additionally verify that project records and original assets have not changed.

## Maintenance rules

- Keep approved avatar assets, genuine project evidence, responsive fallbacks and accessibility states intact.
- Preserve authored scroll distances, scene timelines and native navigation. Smooth wheel input by time, not by discarding distance.
- Remove code only after tracing its callers, selectors and fallback usage. Retain uncertain code pending browser evidence.
- Build and test on an isolated branch. Do not deploy an unverified revision to production.
- Report actual test outcomes and unresolved failures; visual quality requires inspecting real browser output.

See `docs/repository-cleanup.md` for the independent cleanup scope and constraints.
