# Ideas Become Systems — hero scroll

Scope: home cover, type band and first story connection. Branch feat/cinematic-upgrade (existing isolated preview branch); production main unchanged. The previous branch tip before this work was d48a2627d6b2095f5227a747d347a3c18b05c149. The supplied brief measured main b7f80ea, so the supplied baseline and the pre-change cinematic preview are not interchangeable.

## Choreography

| Progress | Visible story |
|---|---|
| 0 | Original cover and B.R.A.C.E. capture |
| .004–.30 | Ideas: question, ink portrait, construction proof, active phrase |
| .30–.64 | Build: B.R.A.C.E. → Lernio AI → CircuitForge; project links/captions sync to the dominant image |
| .64–.90 | Living systems: controlled portrait recession, expanded project proof, headline's existing living-letter flash |
| .90–1 | Handoff: route trace into the story map |

The source of beat boundaries, note states and project crossfade weights is src/hero-scroll.js. Edit the beats/steps/phase windows there, not tick(). app.js uses the existing rAF and 85ms damping. CSS defines a 290svh desktop total pin (190svh travel), 170svh mobile total pin (70svh travel). This interprets the brief's Section 4.5 as total pin length; the brief also mentions 280–300vh travel elsewhere. We choose the shorter reversible interpretation to avoid excessive pinning. No automatic snap/hijacking; content is accessible via the native skip link.

CSS variables --b1 through --b4, --face0/1/2, --ink-progress, --card-lift, --flip, --proj, --beat, --hero-progress and --hero-trace-progress are set from the same progress. Beat and step dataset attributes support tests. The headline remains in its layout box. Safe zones are defined in src/hero-scroll.css. The compact badge uses a reserved corner while the hero is visible. ?debug=layout adds visual outlines; this is a visual inspection aid, not an automatic collision proof.

Reduced-motion, pause, short viewports and lite devices show static project links. The build-time home route includes the same three project destinations without JS. Secondary captures are requested on idle/early scroll; a text fallback is shown until a capture decodes. The project evidence labels come from data.js. Avatar source/assets are untouched.

## Verification

- JS syntax and pure markup render inspected: one H1, three project faces, three static project links, all three existing capture URLs, skip anchor.
- Pure timeline: step changes across all ten sampled 10% windows, normalized crossfade weights; analytic 85ms smoothing agrees at 60/90/120/144Hz to within 1.12e-16 in a source-level execution.
- tests/hero-scroll-audit.mjs produces geometry/opacity/state reports and screenshots across seven viewports; run with --baseline on an earlier build, without it on candidate. tests/hero-smoother.test.mjs covers the pure model. Both wired into CI.
- Local checkout failed DNS resolution of github.com, so a complete browser run and screenshots cannot be claimed here. CI must produce fresh measurements. The source checks do not establish H5 contrast, H7 all pairwise overlaps, H9 trace alignment, LCP/CLS, long tasks, actual frame rate, or browser compatibility. No claims of passing these gates.
- No soft snap implemented, deliberately retaining native scroll. The exact capture selection and note copy can be retuned in the timeline after visual review. The user-approved avatar, exhibition pin and unrelated routes were preserved at source level.

Run: bash build.sh; serve site/ at port 4173; node tests/hero-smoother.test.mjs; node tests/hero-scroll-audit.mjs. The browser harness requires Playwright Chromium. Historical metrics from the brief should not be reported as freshly reproduced results.
