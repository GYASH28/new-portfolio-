# Field Notes audio and rendering audit

The baseline is `7e21da45502ed55e043c800a58415b60b3557ac4`, the revision initially served by the independent preview. The candidate is `2fcf1f4f9926cb7bd6c3a2d7f98f038e197c4486`, built and deployed to that same preview. The open desktop worktree pointed to the separate editorial transformation, so this work started in a dedicated worktree from the live revision. [Independent preview](https://field-notes-independent-preview.onrender.com/), [Candidate commit](https://github.com/GYASH28/new-portfolio-/commit/2fcf1f4f9926cb7bd6c3a2d7f98f038e197c4486)

## What changed

| Change | Evidence and result |
| --- | --- |
| Lossless delivery for four hero illustrations | PNG fallback and authored dimensions retained. Decoded RGBA bytes match for each image. The four payloads total 9,480,358 → 5,783,562 bytes. A fresh desktop run measured 11,356,725 → 7,671,560 bytes transferred for the full page. |
| Localized chapter-curtain progress | The existing clip and opacity formulas consume the same value on the curtain itself. Previously that custom property inherited across the full chapter and its descendants. |
| Cursor annotation and world pose writes | Skip duplicate geometry reads within a scroll refresh and repeated identical annotation or world pose mutations. Cursor hotspot, aperture path generation, phase curves and update cadence are preserved. |
| Semantic sound delivery | Removes the remote build or fetch dependency. Sixteen local WAVs with a build-verified manifest. Common and occasional cues have separate request timing, with bounded context, buffers and voices. |

Resource hashes and per-image comparison are in the analysis artifact. Original assets, project data and avatar source compare cleanly with the baseline. The CSS files and timing curves compare cleanly as well. [Decoded image equality and audio analysis](verification-artifacts/audio-performance/audio-and-image-analysis.json)

## Research and tradeoffs

The existing `FieldFrame` scheduler, weighted scroll integrator, route lifecycle, native scroll progress and intention-based warming already implement the relevant patterns. Lenis provides a reference for elapsed-time scrolling. FastDOM’s batching motivated a localized geometry read. Barba’s lifecycle and existing route preparation supported starting the native cue from platform transition readiness. Scroll-driven animation is suitable for the existing progress indicators. It does not make a texture-heavy mask and blend automatically cheap. No third-party runtime or source code was added. [Lenis source](https://github.com/darkroomengineering/lenis/blob/main/packages/core/src/lenis.ts), [FastDOM source](https://github.com/wilsonpage/fastdom/blob/master/fastdom.js), [Barba transitions](https://barba.js.org/docs/advanced/transitions/), [ScrollTimeline project](https://github.com/flackr/scroll-timeline), [Motion](https://github.com/motiondivision/motion), [Chrome scroll-driven animation guide](https://developer.chrome.com/docs/css-ui/scroll-driven-animations/)

The trace separates style, layout, script, paint and raster. Long intervals occur while style, painting and raster are active, especially in the hero and chapter handoff. Atlas, case and About traces include expensive inherited styling and per-scene drawing. Parallel raster durations sum CPU work across threads. A future fixed-composite experiment for the stationary hero backdrop would need equivalent-pixel checks for supported DPRs, and a new GPU trace with the actual viewport and device. The current release retains the authored layers and effects. [Rendering pipeline](https://web.dev/articles/rendering-performance), [Chrome Performance panel reference](https://developer.chrome.com/docs/devtools/performance/reference/)

## Frame and load evidence

Intel Core i5-6400, Intel HD Graphics 530, Linux/KDE, HDMI 2560×1440 at 59.96 Hz. The recorded CDP diagnostic used Playwright Chromium 159.0.8154.6 headless, 1440×900 and DPR 1. Fresh browser contexts were used for each throttle level. Subsequent pages within a level could reuse HTTP cache entries. Audio was muted to make the rendering workloads comparable. The workstation was shared, and the candidate run overlapped some other QA activity. This makes between-run wall-time changes directional observations only. The traces include JS callbacks and Chrome trace frame markers. Those markers do not measure actual display presentation.

The table reports the p95 callback interval in milliseconds. Machine-readable summaries include median, p95, p99, frame counts, estimated missed 60 Hz slots, long task durations, layout/style/script measures, paint/raster markers, resource transfer and heap. The longer pointer and route cases contain a fixed number of actions instead of a fixed elapsed test duration. Compare those workload counts and elapsed intervals together. [Baseline trace summary](verification-artifacts/audio-performance/trace-baseline.json), [Candidate trace summary](verification-artifacts/audio-performance/trace-candidate.json)

| Phase | 1× baseline → candidate | 4× baseline → candidate |
| --- | ---: | ---: |
| Home idle | 233.4 → 516.6 | 266.7 → 283.3 |
| Hero pointer and text | 349.9 → 500.0 | 483.4 → 766.6 |
| Cloud handoff | 433.2 → 466.6 | 1383.3 → 949.9 |
| Home exhibition | 200.1 → 566.7 | 549.9 → 699.9 |
| Projects showcase | 100.1 → 233.3 | 350.1 → 749.9 |
| Case study | 83.4 → 116.7 | 266.6 → 316.7 |
| About | 83.3 → 150.1 | 583.4 → 433.3 |
| Route changes | 516.6 → 633.3 | 1033.2 → 1083.3 |
| Companion | 216.6 → 316.6 | 866.7 → 1600.0 |

The capture does not establish a frame-rate improvement. Candidate runs saw notably higher hero pointer and exhibition intervals. The tested 4× cloud and About tail percentiles were lower. Style and raster work still dominate large parts of these traces, including work beyond the JS animation callbacks. The reduced transfer size and exact source-pixel preservation are the established performance results. A warmed and throttled trace is a stress diagnostic. The 60/120/144 Hz clock and scrolling model tests verify timing arithmetic and lifecycle.

A focused native-speed CPU rerun against the exact deployed source measured hero pointer p95 at 916.7 → 750.1 ms, and cloud handoff p95 at 600.0 → 766.6 ms. The pointer comparison reversed direction between sweeps. These differently loaded runs do not establish that either revision has consistently better frame pacing. [Focused baseline](verification-artifacts/audio-performance/focused-baseline.json), [Focused candidate](verification-artifacts/audio-performance/focused-candidate.json)

### Cold load follow-up

Three fresh-context runs per condition used cache disabled. Mobile ran at 390×844 and DPR 2, with 4× CPU throttle, 40 ms added latency and 10 Mbps simulated download. Desktop ran at 1440×900 and DPR 1 on local HTTP at native CPU speed. Medians are rounded.

| Cold home metric | Desktop baseline → candidate | Throttled phone baseline → candidate |
| --- | ---: | ---: |
| Transfer | 11.30 → 7.61 MB | 11.28 → 7.59 MB |
| DOMContentLoaded | 3.11 → 2.68 s | 9.41 → 7.62 s |
| Load event | 3.15 → 2.78 s | 16.08 → 11.28 s |
| Largest Contentful Paint | 3.84 → 3.65 s | 9.30 → 8.67 s |

The byte savings are consistent across the three runs. The cold phone LCP remains above the portfolio’s 2.5-second budget. [Baseline cold loads](verification-artifacts/audio-performance/cold-loads-baseline.json), [Candidate cold loads](verification-artifacts/audio-performance/cold-loads-candidate.json)

## 120 Hz gate

This machine’s display was 59.96 Hz. At 120 Hz the presentation budget is 8.33 ms per interval. The measured traces miss that budget and do not certify 120 FPS. For physical validation, select 120 Hz or faster in the OS, confirm the active mode and GPU in the browser, run the preview in a visible foreground window, and record the same scenarios at native speed with Chrome’s Performance frames track. Run a separate stress pass with CPU throttling, and identify presented, missed and partial frames using the native browser and OS metrics. Keep viewport, DPR and gestures fixed across baseline and candidate. The local harness also supports a headed Chromium diagnostic with `HEADED=1` and `CHROMIUM_BIN=/usr/bin/google-chrome`.

The preview remains the review target. The production service tracks `main` at `8ac6a70`. The previous preview render is available in Render history at `7e21da4` for rollback. [Render service](https://dashboard.render.com/static/srv-dca12s3rjlhs738fpk60)
