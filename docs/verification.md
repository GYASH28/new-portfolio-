# Cinematic upgrade — Phase 0–1 checkpoint

Source compared: the existing feature branch at `7dbbfb1` vs. this checkpoint on local `feat/cinematic-upgrade`. Both built with `bash build.sh` and served over uncompressed loopback HTTP. No live deployment, merge, or push to either branch. The original branch already implemented a history-router prototype; no new cinematic routing or intro work is included.

## Mobile measurement

Single Lighthouse 13.7 lab navigation per revision, mobile simulated throttling. Treat these as samples, not production Web Vitals.

| Metric | Baseline | Candidate | Gate |
|---|---:|---:|---:|
| Performance | 70 | 76 | ≥90 |
| Accessibility | 96 | 100 | ≥95 |
| Best Practices | 100 | 100 | ≥95 |
| SEO | 100 | 100 | ≥95 |
| LCP | 5.10 s | 4.73 s | <2.50 s |
| CLS | 0.0014 | 0.0656 | <0.05 |
| TBT | 255 ms | 66 ms | Report |
| Scroll frame interval p95 (4× CPU, scripted lab sample) | 33.4 ms | 50.0 ms | ≤16.7 ms |
| Longest of 4 scripted Event Timing interactions (lab, not INP) | 120 ms | 112 ms | Report |
| Field INP | Not measured | Not measured | <200 ms |
| Home transfer at 390px (uncompressed localhost) | 1,261,120 B | 876,484 B | Report |

The candidate first visit did not fetch the 390,796-byte atlas. Lighthouse attributed its sampled CLS regression to late font swaps. Perf/LCP/CLS/frame pacing are not release-ready. The isolated scroll lab sample is useful for prioritizing profiling, not a real-device guarantee.

## Browser evidence
- 14 route/viewport captures before and after: seven routes at 390px and 1440px, plus footer entry/mid/bottom. No failed responses, document overflows, or console errors/warnings in those sampled route loads.
- Footer: 108 geometry cases passed (nine widths, two themes, two motion preferences, three progress values). At 390px and halfway into the reveal, text bounding-box separation went from 43.1px overlap to 25.8px clearance. The progress indicator moved from the sticky header into the dock. Final mobile footer text clears the fixed dock.
- Existing Chromium route/width/world station/guide suite passed; the targeted Phase 1 candidate also passed the Chromium client routing, gallery keyboard, palette, guide, and sampled axe upgrade suite. Twelve targeted route/theme axe scans also found no violations. This is automated sample coverage, not a complete WCAG audit.
- Firefox, WebKit, a physical device with nonzero safe-area insets, and production Render behavior were not verified in this checkpoint.
- Avatar guard: `avatar-sha256.txt` records identical before/after SHA-256 for all four original avatar assets and `src/avatar.mjs`.

## Reproduce
Build with `bash build.sh` and serve the generated `site/`. Use `TEST_URL` for the running site and `CAPTURE_DIR` for the output (defaults are in the capture scripts). Install Python Playwright/Chromium for the two geometry capture scripts and Node Playwright and axe for the browser suites. All are test tooling, not site dependencies. Set `CHROMIUM_BIN` when using a system Chromium; omit it to use Playwright's installed browser.
