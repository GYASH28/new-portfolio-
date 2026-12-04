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

## Hero scroll review
Implemented the attached Ideas Become Systems brief on the existing cinematic branch. Source parse, generated markup and pure timeline/damping checks passed. Fresh browser geometry, screenshots, visual quality, LCP/CLS, long tasks and H1–H16 complete acceptance have not been verified locally because GitHub DNS is unavailable in this runtime. CI includes the baseline and candidate hero harness. See docs/hero-scroll.md for timing, limitations and reproducibility. Earlier measurements above are not new results. No main or avatar changes.

## Selective Codex Projects integration
Restored feat/cinematic-upgrade as development source, retaining its own home, companion, case studies, about, contact, and shared motion. Ported Codex's four-room Projects exhibition, world route scenes, archive index and project-only CSS from snapshot 8224b12. All 12 rendered world assets and authoring sources carried over by identical blob references. Source parse and pure markup checks completed. Browser and visual checks pending. No production changes.

## Hero-only cinematic refinement
Starting revision 4c6505a. Preserved source layout/behavior of Projects, worlds, about, contact, case studies, footer, companion and all original avatar/art assets. Native sticky hero uses 255svh desktop (155svh travel) and 184svh compact (84svh travel), with the existing 85ms shared damping. The three project captures reveal via progressive clip-path cuts, with the previous capture left underneath to avoid dark midpoint fades. Distinct layer motion: slight headline rise, original portrait scale bounded approximately .965–1.028, independent background plate/negative/orbit, 19% project-card enlargement and measured viewport-relative rise. The final proof remains composed until natural sticky release rather than reverting to the initial pose. The original pointer lens is not a fisheye or radial warp; no extra distortion or image assets added. Existing pure timeline and new cinematic continuity, cut ordering and endpoint assertions executed successfully in JS. The full browser audit now checks actual headline line rectangles, proof arrival/release and reverse scroll. Local git checkout still fails DNS, so candidate full-site browser/visual/performance proof is pending CI. Previous quality run 47350779303 reported 65 performance, 7.09s LCP, CLS .0656 and 85ms TBT; these are not measurements of this revision.

## Subject-to-process hero
Replaces the decorative empty-room photo and arrow (hero only) with a four-stage process illustration. Existing portrait assets and small halftone contact print are retained. On scroll the portrait moves left and shrinks to 74% within its stage, the sun moves with it, and the question/sketch/build/test diagram draws in cumulatively. The outgoing trace is measured from the process endpoint. The old changing note is relocated to the existing progress rail; canvas labels no longer overlap the artwork. No new images, global motion effects or project screenshot display. Source syntax, timeline order, continuous line and reversible pose assertions executed. Full browser verification remains pending CI; local runtime cannot resolve preview host. Other pages and original avatar assets unchanged.

## Editorial page turns and removed process spread
User-requested deletion of the standalone An idea in motion spread; the hero retains its process artwork, with legacy home #process mapped to #selected and skip focus moved to the exhibition. The short existing type-band ribbon remains as a divider. Transition research: Codrops MERSI (2026-07-27), Joffrey Spitzer (2026-02-18), Podium (2026-06-23), Design Embraced (2024-03-21), Brandon Yasin (2026-11-04), and Chrome same-document View Transitions guidance. Adopted native snapshot choreography with directional editorial sheet turns, gallery lifts, and matched actual images/titles where visible. World exits return to their corresponding atlas chapter; back history restores position. No new packages, assets or global scroll effects. Fallback and reduced motion navigate immediately. Source syntax checked; full browser and performance verification pending. Local container DNS cannot resolve the preview host.

## Scroll chapter handoffs (corrected interpretation)
The owner meant section-to-section scrolling, not URL navigation. Restored prior route transition implementation and CSS from 3fbdb2c, while keeping the redundant story section removed. Research: Codrops SVG Mask Transitions on Scroll (2026-03-11), Nite Riot section overlap (2025-04-15), and Trionn scroll choreography (2026-07-15). Adopted native sticky overlap tails, no added document length: desktop 76svh hold matched by negative margin, existing hero/exhibit narrative travel excludes the hold. Regular sections retain natural content height and stick at their bottom. Incoming sheet edge is scrubbed by real scroll progress; outgoing artwork recedes subtly. Compact devices use natural flow and a smaller seam, reduced motion/pause bypass effects. Local Chromium isolated layout fixture verified outgoing top remains 0 while incoming moves from 900 to 216px and covers it, including a normal section's sticky tail. Full portfolio browser screenshots/tests and performance not yet verified; preview DNS unavailable from local runtime.

## Granular ink transitions / hero simplification
Removes the rejected process-overlay list, process progress rail, and connector path from the hero while retaining the existing portrait assets, editorial headline, small contact print and navigation. Hero pin length reduced to 148svh desktop/125svh mobile before the existing overlap tail; portrait settles by only 2.5% rather than shrinking to 74%. Replaces polygon leading edges with a seeded granular alpha mask of the incoming DOM and a bounded canvas particle band; native scroll position controls both, no independent animation loop. Desktop mask is applied only during a seam, compact screens retain natural flow with smaller particles, pause/reduced motion disable the effect. Local Chromium fixture using the same mask and grain algorithms verified the actual composited granular reveal (1440×900, midpoint band 188px), exact pixel-identical forward/reverse midpoint, exact restored opening, and no mask or particle canvas visible at either endpoint. Fixture is not the full portfolio. Live browser visual/performance verification remains outstanding because the local container cannot resolve the Render hostname. Existing project routes and companion untouched.

## Particle ribbon and navigation instrument
Supersedes granular mask. Real scroll-controlled 3D-style filament composed of seeded moving particles (up to 3400 desktop, 950 compact), drawn in three batched paths on a pointer-transparent canvas. Preserves original homepage chapter geometry; no distortion or extra asset files. Route transitions now use an explicit bounded canvas clock, not browser View Transitions: directional particle/tile coverage, opaque midpoint before real router commit, reverse history, cancellation and immediate pause/reduced motion. Desktop 1000ms, compact 720ms. Dock retains four routes and existing controls; added moving active plate and indexed glyphs. Source syntax and 1000-cell coverage/trajectory assertions passed. Added full-site browser regression for route canvas with native API disabled, actual nonempty pixels, Back, rapid clicks, dock alignment and reduced motion. Candidate browser/performance results pending CI; no claim of full visual QA. Existing hero, project content, rendered world assets and avatar unchanged.

## Research-based stationary aperture scroll handoffs
Replaces the rejected particle ribbon between homepage sections (click-navigation particle transition remains byte-identical). References: Codrops [Trionn](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/), [MERSI](https://tympanus.net/codrops/2026/07/27/between-print-and-digital-the-making-of-mersis-website/), [Pell Mell](https://tympanus.net/codrops/2026/03/27/pell-mell-crafting-a-visual-exploration-platform-with-editorial-rhythm/), [Dondre Green](https://tympanus.net/codrops/2025/01/07/case-study-dondre-green/), [Nite Riot](https://tympanus.net/codrops/2025/04/15/nite-riot-minimalism-gets-a-wild-side/). Chosen design: native full-viewport overlap tail (100svh, offset by equal negative margin), fixed incoming composition, rectangular aperture opening first vertically then horizontally from the right-side visual focal point. First amber ribbon fades early during aperture to avoid cutting across typography; no additional graphics. Full-height desktop sheets get a minimum 100svh to maintain coverage; contact-to-footer and compact screens use natural flow; pause/reduced motion bypass overlap. Source checks and 1001 monotonic geometry samples passed. Local Chromium fixture (not the production site) tested 18 scroll samples across three boundaries and pixel-identical midpoint after reverse scrolling. Initial three-blade design rejected after fixture inspection. Live full-site browser QA pending, as container cannot resolve preview host. No route transitions, nav dock, core portrait, project data, companion or avatar changes.

## Camera handoff, replacing aperture
Owner rejected the aperture. Removed all clip-path and scroll masks from the seam implementation. Existing full-viewport overlap tail retained without changing core section geometry or duration; background blends while foreground recedes upward and incoming foreground settles independently. No new drawing surface, scroll lock, animation loop, distortion or assets. Compact and reduced-motion fallback remains natural flow; keyboard-focused content forced readable. Source syntax, 1001 monotonic timeline samples and foreground overlap bound checked. Click-navigation particle transition code retained byte-identically. Browser and frame-rate verification of candidate pending; no visual-quality claim.

## Continuous editorial thread
The owner clarified that seamless means a visual narrative, not a page swap effect. Replaced all scroll aperture/camera/particle overlays and artificial boundary holds with a continuous document-space SVG thread, following the outer margins and crossing each short pigment bridge with cubic curves. Existing original hero and exhibition pins remain; all other content stays in native flow. Decorative type ticker replaced by first stitch. Pigment transitions are derived from actual adjacent section backgrounds, including paper theme, and the thread switches between gold and rust for contrast. Scroll scrubs the single path; reduced motion displays it fully, without moving tip. No page opacity or transform effects. Existing click-navigation particles unchanged. Source syntax, color classification and path progress checks passed; complete deployed visual QA and frame timing pending. New browser test verifies the eight chapters, seven bridges, forward/reverse path progression, no old holds, reduced motion and route isolation.

## Approved route motion studies (not scroll transitions)
Adapted the five approved standalone Motion Lab concepts onto actual browser View Transition snapshots: liquid droplet and irregular bloom for Home/Projects, circular match cut into world rooms, perspective paper hinge for case entry/exit, mosaic fragments for case-to-case, expanding ribbon for the remaining route pairs. The prototype used an affine paper mesh and freely transported sampled pixels; native page snapshots use a perspective hinge and seeded fragment masks instead, not identical renderings. Older engines use the existing particle canvas fallback. No changes to scroll thread/model/CSS or homepage section layouts; no demo assets imported. Existing pause and hidden-document completion behavior retained. Added route mapping, native and fallback browser checks. Candidate visual QA pending CI; no full-site performance claims.
