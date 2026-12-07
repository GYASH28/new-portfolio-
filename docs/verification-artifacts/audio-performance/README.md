# Reproducing the audio and rendering evidence

The baseline is `7e21da4`. The deployed source is `2fcf1f4`. Start independent static servers, using the actual built site for each revision. The verification scripts use Node with Playwright and the axe Playwright integration. Browser dependencies are test-only.

```bash
git worktree add --detach /tmp/field-notes-audio-baseline 7e21da4
(cd /tmp/field-notes-audio-baseline && bash build.sh)
bash build.sh
python3 -m http.server 4181 --bind 127.0.0.1 --directory /tmp/field-notes-audio-baseline/site
# In another terminal
python3 -m http.server 4182 --bind 127.0.0.1 --directory site
```

```bash
npm install --no-save --no-package-lock playwright @axe-core/playwright
npx playwright install chromium firefox webkit
node tests/repository-integrity.mjs
node tests/frame-clock.mjs
node tests/runtime-regression.mjs
node tests/field-audio-policy.mjs
TEST_URL=http://127.0.0.1:4182 node tests/field-audio-browser.mjs
TEST_URL=http://127.0.0.1:4182 node tests/audio-performance-routes.mjs
TEST_URL=http://127.0.0.1:4182 CAPTURE_DIR=/tmp/field-notes-candidate RAW_TRACE_DIR=/tmp/field-notes-candidate/traces node tests/audio-performance-capture.mjs
TEST_URL=http://127.0.0.1:4182 CAPTURE_DIR=/tmp/field-notes-candidate CAPTURE_LOADS=1 node tests/audio-performance-capture.mjs
TEST_URL=http://127.0.0.1:4182 CAPTURE_DIR=/tmp/field-notes-candidate/motion CAPTURE_VIDEO=1 node tests/audio-performance-motion.mjs
```

Repeat against port 4181 with a separate capture directory. `CAPTURE_SCENES` accepts a comma-separated list such as `pointer,cloud`, and `CAPTURE_RATES` accepts `1` or `4`. For comparable visual checks wait for fonts and decoded hero imagery, use the same scroll and pointer coordinates, and let the first compositor updates complete. The `raw/` directory retains local traces, unscaled PNGs, videos and unmodified creator-published previews. It is excluded from Git to keep the review patch small.

## Visual artifacts

- [Desktop hero](home-desktop.jpg) and [responsive hero](home-responsive.jpg) cover the four specified desktop viewports, tablet and both mobile orientations.
- [Projects and four project worlds](projects-and-worlds.jpg) and [About, Contact and 404](about-contact-404.jpg) compare the major static screens.
- [Motion checkpoints](motion-comparison.jpg) cover the cursor, forward cloud sequence, exhibition, Projects showcase, world, modal, portrait flip, companion and footer.
- [Pixel comparison](visual-diff.json) records 25 stills. The 18 secondary-route comparisons were pixel-identical. Home pairs differ by at most two of 255 levels per RGB channel. The initial 820×1180 still caught the campus photograph before paint on one run. Matched recaptures waited for decoded media and an additional 900 ms. The campus photograph and its geometry matched. No masks were applied to the stills.
- The motion videos capture actual interactions and the authored transition behavior. Moving cursor history, CSS animation phase and scroll settle can vary with delivered frames. The still-pixel bound above applies only to the settled screenshots.
