# Field Notes QA baseline

The newest GitHub branch on December 6, 2026 was [fix/full-page-scroll-elasticity](https://github.com/GYASH28/new-portfolio-/tree/fix/full-page-scroll-elasticity). Its tip was `555c9db4d887a522e1093f81360060168e03395f`. QA ran on the dedicated `codex/field-notes-stability` branch. The pristine build is frozen under local `docs/qa/baseline/site/` and serves on port 4191.

The [existing independent Render preview](https://field-notes-independent-preview.onrender.com/) returned HTTP 200. The generated local root shell and Render response had matching SHA-256 `8f8452ee74a262264ad1c01191405973cf60a378af39d389f0088373556fff07`. The static integrity suite checked 35 generated route shells, local references and sitemap entries. The 21 canonical routes include the homepage, Projects, About, Contact, four worlds and 13 case studies.

The baseline records browser console and request failures, screenshots, a desktop journey recording, a Chromium trace, frame samples, Lighthouse and forced-GC memory measurements. Raw evidence stays in the local worktree under `docs/qa/baseline/`. The separate `docs/qa/live/` directory holds browser captures from Render. Keep both directories when repeating a run.

## Reproduction

```sh
npm install --no-save --no-package-lock playwright@1.60.0 @axe-core/playwright@4.10.2 lighthouse@12.8.2
npx playwright install chromium firefox webkit
git worktree add --detach /tmp/field-notes-pristine 555c9db4d887a522e1093f81360060168e03395f
(cd /tmp/field-notes-pristine && RENDER_GIT_BRANCH=fix/full-page-scroll-elasticity bash build.sh)
python3 -m http.server 4191 --bind 127.0.0.1 --directory /tmp/field-notes-pristine/site
```

From the QA checkout, build once to create the route manifest, then run each assay in series on an otherwise idle machine.

```sh
RENDER_GIT_BRANCH=codex/field-notes-stability bash build.sh
for mode in visual journey profile memory trace resilience; do
  node tests/stability-audit.mjs "$mode" http://127.0.0.1:4191 docs/qa/fresh-baseline
done
CHROME_PATH="$(node -p 'require("playwright").chromium.executablePath()')" \
  npx lighthouse http://127.0.0.1:4191/ --chrome-flags="--headless --no-sandbox" \
    --output=json --output-path=docs/qa/fresh-baseline/lighthouse.json --quiet
```

Set `QA_ENGINES` to select engines and `QA_SIZE` to rerun a single viewport. Evidence is generated in CSS pixels. DPR 2 uses separate browser contexts. Browser runs used Chromium 148 on Ubuntu 26.04 with four Intel i5-6400 cores and Intel HD 530 hardware. Playwright's Ubuntu 24.04 fallback Firefox build runs on this host. Native display presentation and physical device results require separate testing.
