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

## Cinematic preview — Phases 2–8

This is a review build, not a release-ready promotion. Local Chromium exercised the two layout widths and the nine-width footer matrix, intro lifetime and skip/replay, Home → Work, World → case, case → next/back, About/Contact, animation fallback, modal/focus, grounded project navigation, and comparisons. The existing Chromium route and upgrade suites passed with no reported errors or serious/critical axe violations in their samples. A separate axe sample checked 12 route/theme combinations. The Phase 5 agent’s isolated build additionally checked all 13 case pages at 390px and 1440px. Firefox/WebKit and field telemetry were not verified locally. Workflow configuration enables CI on the cinematic branch and PRs; do not infer that a CI run is green.

| Mobile local lab | Phase 0 | Cinematic |
|---|---:|---:|
| Lighthouse Performance | 70 | 80 |
| Accessibility | 96 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| LCP | 5.10 s | 4.43 s |
| CLS | 0.0014 | 0.0656 |
| TBT | 255 ms | 85 ms |
| Scripted scroll frame interval p95 (4× CPU) | 33.4 ms | 50.0 ms |
| Field INP | Not measured | Not measured |

Lighthouse 13.7 local loopback nav, one sample each, no backend/production latency. The candidate indexable lab copy omits only preview noindex from the home response; the actual Render preview is intentionally non-indexable. A separate candidate preview sample reported CLS 0, so CLS varies; the indexable run missed the 0.05 threshold. The candidate also missed performance, LCP and p95 budgets. Reports and recorded Chromium paths are delivered with this review build.

Contact works in validated mailto draft mode unless the site supplies a same-origin `POST` endpoint that accepts the form fields and returns `{"accepted":true}`; set its relative path in the `field-notes-contact-endpoint` meta tag once a real tested backend exists. Do not put service keys in the page. No external voice service/model has been enabled. Cache fingerprints apply to shell URLs, not immutable content-addressed filenames for the whole CDN.

## Opening film v2 review
The preceding measured numbers refer to the earlier cinematic revision, not the replacement intro. New intro source passes a JavaScript parse check; browser, frame-time, LCP/CLS and video evidence for this revision are pending. The test runner now captures 4 stages and video at 390 and 1440 and asserts the session, skip and reduced-motion behavior. The new code uses only existing hero assets; no additional unique image URLs or avatar files changed. Timing constants: 4450ms desktop, 2850ms mobile, 250ms reduced-motion. These are configured durations, not measured playback results. Local git clone remains blocked by DNS in this chat runtime. No production/main changes.

## Opening film v3 pacing correction
Source audit identified an uncovered interval between paper-scene opacity removal and the delayed colored strips, plus competing animations on the real hero. The sheet now remains opaque until its own stepped clip reveal, with a stable underlying hero, timed image readiness, and a single starting frame. Desktop 4450 ms, mobile 2950 ms, reduced motion 250 ms. Browser test samples cover the identity hold, stable editorial sheet, paper departure, and clear hero. Source syntax checked; actual browser playback, frame timing, Lighthouse and screenshots remain pending CI. No avatar or main changes.

## Practice map v3
Replaced flat rotated project tiles with four hand-authored SVG dioramas, real project image references from data.js, shared projection/lighting, independent depth layers, damped pointer parallax, responsive layout and scene entrance links. Node-compatible source parse and pure markup render checked: 4 scenes, 4 capture URLs, 4 world routes, no duplicate SVG IDs. New Chromium assertions cover capture requests, 44px minimum labels, no label intersections, desktop fullscreen geometry and screenshots at 390/1440. Browser and visual checks are not yet measured for this revision; the earlier generated image is an art direction reference, not a screenshot of the implementation. No avatar changes, no main changes, no new runtime dependencies.

## Projects exhibition

The local preview renders four full-width chapters from original ray-traced WebP assets. The layered artwork was checked at 320 × 640, 390 × 844 and 1440 × 900. Chromium, Firefox and WebKit exercised chapter navigation, keyboard and touch activation, the AI world station selector, history restoration, and the reduced-motion layout at desktop and phone widths. Chromium also verified pointer settling and poster fallback with a blocked foreground image. The scroll recording measured 9.74 CSS pixels of relative movement between the two depth layers. Frame timings during screen capture are recording-dependent.

The static build passed the prerender contract for all 35 route files. All four rooms use uncropped screenshot textures and share the same camera. The initial poster is about 66 KB, and the complete four-room artwork set is about 580 KB. The browser requests the passes near the viewport.

## Codex branch integration
Hero-only changes ported from 27e5ce9 onto Codex f68e81f. Shared scene collection uses $$; the timeline is isolated from the common scheduler if it throws. Codex guide, avatar and rendered world assets untouched. Source syntax and integration checks only; browser, Lighthouse and visual acceptance pending. No main or preview service configuration changed.

## Optical hero camera — living-guide
Native sticky desktop (300svh total; 200svh travel) and mobile (195svh total; 95svh travel) stages share the existing damped scheduler. Camera key poses are reversible: portrait zoom 1.38x then 0.72x, project proof 1.86x, independently choreographed orbit and paper layers. SVG feDisplacementMap uses an inverse radial 96x96 map; amount combines scroll position and bounded velocity and is disabled outside the hero, on pause and reduced motion. Interactive links and type are not filtered. Pure timeline, camera range, velocity, endpoint and field assertions executed successfully in isolated JS. Local Chromium optical calibration using the same field/filter: on a 400px grid at scale .32, line positions at x160/240 shifted to x139/261, and outer x40/360 to x34/366, confirming nonuniform radial displacement. This is a component fixture, not a screenshot or visual verification of the complete portfolio. Full browser tests and perf budgets pending CI; network DNS prevents cloning the repo locally. Codex's guide/worlds and avatar remain unchanged. No preview service was reconfigured or production deployment performed.

## Peripheral viewport optics correction
Supersedes the portrait-scoped optical camera implementation. Restored the previous collage proportions and native sticky choreography, then attached a pointer-transparent, scroll-velocity-dependent SVG backdrop displacement overlay to the viewport outside main. The map is neutral across the central 62% of both dimensions; edge displacement is bounded and disabled on pause/reduced motion/dialogs/intro. Existing route and guide architecture untouched. An isolated Chromium grid fixture verified changed edge pixels and an unchanged central rectangle. Full deployed browser and performance tests remain pending. Unsupported backdrop SVG implementations fall back to native undistorted scrolling.

## Living-guide cleanup
The prior optics implementation is intentionally removed. Source audit and previous successful Revamp CI run 47349669229 informed the cleanup. Removed unreachable panorama code and obsolete listeners, preserved active atlas/exhibit/guide, guarded canvas context and hero fallback, corrected focus, and pruned detached motion targets. Fresh candidate browser verification and budgets remain pending. Prior reports refer to their respective commits, not the cleanup revision.


## Cleanup regression — restored design
Owner reported lost core designs after e4e2f3d. Reverted all layout/style pruning and application refactoring to the pre-cleanup revision 75623b4, excluding only the rejected viewport distortion hooks and assets. The earlier cleanup claims are historical and superseded. No further design deletion is authorized by this restoration. Browser verification of the restored candidate remains necessary.
