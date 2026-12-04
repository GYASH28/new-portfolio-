# Field Notes — cinematic upgrade audit, Phases 0–1

**Baseline:** pre-change development revision `7dbbfb1619a6429a669537367553a4e712f1547c` from `feat/transitions-and-case-studies`. Production `b7f80ea` is distinct and was not changed. The development baseline already has a history router and native transitions, so the prompt's full-reload diagnosis applies to the older production snapshot, not uniformly to this branch. No transition choreography was started in this checkpoint.

| Severity | Finding | Phase 1 change / evidence |
|---|---|---|
| Critical | Lightbox threw when treating a single DOM element as a collection in two places. | Use the collection selector for both unique gallery items and gallery buttons. Existing keyboard check exercises the gallery. |
| Critical | Command palette's selection code threw on non-collection and lost active option. | Use the result collection, preserving arrow/Enter behavior and active descendant. |
| Major | F1: footer italic word moved into the email; 390px forced mid-motion overlapping text boxes reproduced. | Stable text line boxes, isolated email, bounded desktop-only reveal. |
| Major | F2: footer name clipped and split against opposite edges. | Remove clipping, keep both words left-aligned in normal flow; wrap whole words if needed. |
| Major | F3: third link inherited the wrong indentation; some tap targets were below 48px. | Equal padding and row heights, measured at narrow widths. |
| Major | F4: dock clearance was a guessed padding value; roaming guide could move over controls. | ResizeObserver measures dock geometry; account for safe area, avoid the dock in roam placement and suppress the closed, unfocused guide as the footer enters. An open guide remains usable; keyboard focus is not forcibly stolen if a user scrolls while focused on its launcher. |
| Major | F5: trace and large return seal competed with mobile text and email. | Remove mobile trace, use a compact 48px return control, restrict desktop trace to the badge side. |
| Major | F6: progress bar lived under the transparent fixed header and crossed content at y=52 on mobile. | Put progress physically inside the dock's navigation, independent of its layout mode. |
| Major | F7: fixed header and short targets on world/case routes. | Measured document scroll clearance; 44px dock controls and world back button. Check top heading and header bounding boxes in the audit sample. |
| Minor | F8: viewport-sized mobile footer produced dead space unrelated to safe-area clearance. | Let mobile footer follow contents and use shared spacing/clearance tokens. Desktop retains a deliberate full-screen ending. |
| Major | World station selection could be overwritten by intermediate scroll positions before a station jump completed. | Preserve requested station during bounded smooth travel; release on completion or manual interruption. Abort pointer listeners on route teardown. |
| Major | Axe flagged invalid semantic names, mismatched visible/accessible control labels, and low-contrast case/contact accents. | Name the hero heading rather than its emphasis fragment; align launcher and return labels; darken the relevant marks and improve the paper-theme CTA. |
| Major | The first ambient guide update downloaded the 390KB avatar atlas on a fresh visit. | Keep the static avatar initially; later route changes and user interaction retain reactions. No edits to avatar art, manifest or clip code. |
| Major, open | Mobile Lighthouse and motion smoothness release budgets, full WCAG review and cross-browser evidence. | Record measured results. This is not a release or Phase 2 checkpoint approval. |
| Major, separate scope | Sparse project evidence, interface redesign, intro, SEO delivery improvements and contact transport. | See existing `NEEDS_INPUT.md` and the later phases. Contact still prepares a mail draft; no endpoint or secrets added. |

## Other audit coverage
- Route samples: main heading count, distinct document titles, minimum control sizes, image alt attribute presence, failed responses, console errors/warnings, and horizontal overflow. Baseline/candidate reports record the actual sample rather than claiming an exhaustive audit.
- Footer regression test: nine widths × two themes × two reduced-motion settings × three forced scroll-progress values; checks text boxes, alignment, dock containment, guide visibility and document width.
- Global listeners, canvas lifecycle and focus remain part of cross-browser QA. No claim that automated checks prove WCAG compliance or expose every leak.


## December 4 — living-guide cleanup audit

Scope: current deployed Codex branch at 75623b4. This is a source-level audit plus review of actual CI logs from run 47349669229, not a fresh visual inspection of every viewport. The prior run passed the build, route/width/station/reduced-motion checks and companion tests. The separate quality-gate run 47349669194 was still running at audit time.

| Priority | Finding | Resolution / status |
|---|---|---|
| High | User rejected both localized and viewport optical distortion. | Removed the viewport filter assets, references, tests and scheduler hooks. Portrait filter already removed in previous revision. Native scroll retained. |
| High | Hero timeline initialization/frame exception could leave an empty pinned area. | Static hero fallback on error, reset progress and request layout refresh. |
| High | Canvas context can be unavailable. | Guard canvas resize/context setup. |
| Medium | Old panorama carousel has no call site or rendered deck; superseded by Codex atlas and selected-work exhibit. | Deleted renderer, state, update routine, seven global listeners and dedicated selectors. Kept actual exhibit, world fallback and archive. |
| Medium | Legacy work-pin keyboard handler targets unreachable case-file children. | Removed; active exhibit's own keyboard handler remains. |
| Medium | Dead boot timer and visibility flags never activated; unused per-frame variable. | Removed dead state. Intro module remains authoritative. |
| Medium | Short-height static hero still performed ambient camera and canvas work. | Stop hero ambient loop in lite mode, preserve global scheduler. |
| Medium | Route changes and archive redraw could leave stale motion target references. | Prune disconnected nodes during measurement; skip detached targets during updates. |
| Medium | Debug layout query discarded by canonical routing. | Preserve debug alongside existing performance/slow-motion flags. |
| Medium | Anchor links did not transfer focus consistently. | Focus destination without scroll before existing measured scroll logic; ignore modified clicks. |
| Low | README described old hash-only routes and older gallery. | Updated current source and live preview instructions. |
| Open | CSS cascade contains multiple historical layout layers. | Remove only confirmed dead panorama selectors; retain shared and fallback selectors until browser coverage confirms safe removal. |
| Open | Current mobile LCP, CLS, INP, frame timing, actual visual collisions and cross-browser behavior. | Await fresh browser/quality reports; no release-ready claim. |
| Open | Missing content evidence and delivery endpoint for contact. | See NEEDS_INPUT.md; retain honest mail draft fallback. |

The audit is incremental. Do not interpret passing existing tests as proof that every visual anomaly has been eliminated.


## Cleanup regression — restored design
Owner reported lost core designs after e4e2f3d. Reverted all layout/style pruning and application refactoring to the pre-cleanup revision 75623b4, excluding only the rejected viewport distortion hooks and assets. The earlier cleanup claims are historical and superseded. No further design deletion is authorized by this restoration. Browser verification of the restored candidate remains necessary.
