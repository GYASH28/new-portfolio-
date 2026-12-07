# Field Notes release verification

Source `2fcf1f4` is live on the independent preview through Render deployment `dep-dcbdqc4ipgvc73bh5cog`. The verified baseline and rollback point is `7e21da4`. The separate design worktree remains at its previous revision. [Independent preview](https://field-notes-independent-preview.onrender.com/), [Live asset checks](verification-artifacts/audio-performance/live-assets.json)

| Gate | Result | Coverage |
| --- | --- | --- |
| Static build and repository integrity | Pass | 35 generated route shells, local HTML and CSS references, sitemap, all 16 WAV SHA-256 values, and unchanged protected assets, project data and avatar source. |
| Browser route and viewport smoke | Pass | 116 visits across Chromium 159.0.8154.6, Firefox 159.0 and Playwright WebKit 27.2. All 13 case studies, four worlds, Home, Projects, About, Contact and the static 404 at desktop. Representative phone, tablet and landscape routes. No unexpected failed local requests, JS exceptions or horizontal overflow in the sampled routes. |
| Audio policy and playback | Pass | Playwright Web Audio in all three engines, Chromium touch, HTML audio fallback, native and fallback route covers, keyboard and dialog interactions, repeated activation, persisted mute, silent navigation history, and local asset loading. Simulated time verifies pending cue expiry, visibility and mute cancellation, and cloud direction, hysteresis and cancellations. |
| Live sound | Pass | Chromium playback smoke on the public URL. All WAV and hero files match the candidate build. HTTP 404 verified for an invalid live path. |
| Authored visuals | Pass for the sampled settled screens | 25 matched stills at seven viewport configurations. Cursor visible and at the exact injected hotspot. Motion checkpoints and recordings include the three cloud beats, exhibition, Projects, world, gallery, About, companion and footer. See the screenshot timing note in the evidence index. |
| Accessibility | Existing findings | The same serious Axe contrast or visible-name findings occur in the baseline and candidate on the same nodes. Home, Projects and About report accessible-name mismatch. The sampled B.R.A.C.E. case reports contrast. Contact reports zero violations in the sampled state. |
| Long-session smoke | Pass for listener count | After 18 in-app route transitions and explicit GC, Chromium showed one document and 147 event listeners in every sample. Nodes were 951 → 955. JS heap went from 2.67 to 3.15 MB. The sample is too short to establish a leak-free lifetime. |
| Refresh-independent timing | Pass | Existing shared clock and weighted scroll checks at 60/120/144 Hz, plus route cover and cancellation models. |
| 120 FPS | Uncertified | 59.96 Hz test display. Profiled critical motion phases show stalls, and the trace comparison does not show a consistent cadence improvement. |
| Listening and physical-device acceptance | Outstanding | Verified decoded playback and objective signal levels. A human audition and real iOS audio output remain open. |

The browser also played the intended sample after a successful and a failed clipboard operation, companion open/send/reply/close, and deliberate world station selection. Clipboard outcomes used a browser fixture. [Action cue measurements](verification-artifacts/audio-performance/action-cue-checks.json)

[Browser matrix](verification-artifacts/audio-performance/browser-matrix-candidate.json), [Audio test log](verification-artifacts/audio-performance/audio-browser-checks.txt), [Live browser log](verification-artifacts/audio-performance/live-browser-checks.txt), [Visual and trace index](verification-artifacts/audio-performance/README.md), [Performance report](AUDIO_PERFORMANCE_REPORT.md)

## Existing test suite

The existing build, frame clock, runtime regression, weighted-motion model, hero smoother, type motion, intro first paint, multi-route project showcase and shared/custom type browser tests passed. The dedicated case-film suite passed all 13 case studies, and the cinematic footer suite passed 108 geometry checks. The review also ran older tests tied to previous iterations of the portfolio. The old cursor-ring, non-sticky hero, engraved-sun and route-particle selectors fail against the same `7e21da4` baseline. The old route-study effect assertion expects `liquid` where the baseline returns `project-aperture`. The scroll-seam model references the earlier `pose` API. Existing scripts and assertions are retained. Fresh candidate-specific checks exercise the actual paper cursor, current hero, accepted native and fallback route behavior, and both old and new media deliveries.

The supplemental Lighthouse run completed on both builds. Neither build met the required Lighthouse budget. [Lighthouse summary](verification-artifacts/audio-performance/lighthouse-summary.json)

The larger legacy suites also encountered harness and time-budget limits in this workstation run. Per-suite logs are retained locally with the raw evidence. The focused matrix supersedes any inference of browser coverage from a timed-out suite. It records sampled device dimensions separately from the physical-device gate.
