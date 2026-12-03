# Verification — feature branch, pending browser gates
Baseline revision: b7f80ea26ffc5f75b0cb81b7d9cdd00811ccd9f9.
Source checks: application, data, worlds, guide (imports excluded for parser-only check), route generator parsed successfully. Route generator exercised with in-memory filesystem: 35 HTML routes; all 13 case routes contain a heading; MERIT OS prerender contains case content and unique title. This is not a full build or browser test.
CI workflow: Field Notes quality gates, Ubuntu 24.04, Chromium/Firefox/WebKit, existing width suite, axe, baseline and candidate screenshots, Lighthouse JSON and transfer timings. Artifacts are uploaded to the workflow run, not claimed as checked-in screenshots.
| Metric | Before | After | Gate |
|---|---|---|---|
| Performance | pending | pending | >=90 |
| Accessibility | pending | pending | >=95 |
| Best practices | pending | pending | >=95 |
| SEO | pending | pending | >=95 |
| LCP | pending | pending | <2500 ms |
| CLS | pending | pending | <0.05 |
| TBT | pending | pending | report |
| INP | unmeasured | unmeasured | <200 ms |
| p95 frame | unmeasured | unmeasured | <=16.7 ms |
Local GitHub DNS failure prevents complete checkout; no local full browser, console, visual, cross-browser, Lighthouse, or frame-time result is asserted. No release acceptance claimed. Field INP cannot be established from a navigation Lighthouse report. Static preview is for review only.
Remaining: complete visual QA and correct any CI failures; measure transition video/frame times; verify contrast/tap targets and companion collision behavior; improve asset sizes, cache fingerprinting, social cards, lazy code/CSS splitting; add missing 20-pose assets if available; configure actual form delivery endpoint; complete case evidence (NEEDS_INPUT.md). No production/main update.
