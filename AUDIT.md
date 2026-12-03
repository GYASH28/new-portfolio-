# Source audit — Field Notes
Baseline: main b7f80ea26ffc5f75b0cb81b7d9cdd00811ccd9f9. Source findings only; browser findings pending.

| Severity | Finding | Evidence / repair |
|---|---|---|
| Critical | Route navigation reloads | app.js openRoute uses location.assign; global click interception only handles hash links. Replace with one history router. |
| Critical | Atlas also reloads | src/worlds.js mountAtlas uses delayed location.assign; remove competing click handler. |
| Major | Dead transition implementation | beginMosaic is never called; updateMosaic runs in tick; remove and use native transitions. |
| Major | Fragment/history conflict | parseHash treats unknown fragments as routes and both popstate/hashchange rerender. Preserve local anchors, canonicalize legacy hashes, deduplicate events. |
| Major | Focus and route cleanup | render only focuses h1 if already focusable; contact h1 lacks tabindex. Reset gesture and frame state; inspect atlas cleanup and guide persistence. |
| Major | Case evidence incomplete | 6 null caseStudy records; five lack images. Keep real descriptions and explicitly identify missing evidence. |
| Major | No meaningful initial HTML | build-routes only changes canonical; index main contains one-line noscript. Render semantic route content and metadata. |
| Major | CI gate incomplete | Existing verification document reports unsupported runner and unmeasured budgets. Run PR CI on supported image. |
| Major | Contact endpoint absent | Mailto only. Implement validated draft fallback; do not claim delivery until endpoint configured. |
| Major | Palette and lightbox keyboard support incomplete | Existing palette selected class has no active-descendant; lightbox has no gallery navigation. |
| Pending | Console, contrast, tap targets, image dimensions, overflow, screen readers, leaks, p95 frames | Require actual browser/axe/trace evidence at 360–2560px; no blanket pass asserted. |

No production changes authorized by this audit. No new dependency in runtime.
