# Independent repository cleanup

## Scope

Branch: `fix/full-page-scroll-elasticity`. Base: `46991f266ff7cdd8602a6034d843b91b2d1c20ba`. No production merge, deployment or wholesale rewrite.

## Changes

- Removed the uncalled shared-element transition helpers `shared`, `caseHero`, `caseSource`, `findCaseSource`, `clickOrigin`. Active route-study transitions and fallback remain.
- Removed the retired cursor-trail renderer, its hidden canvas, style rules and scheduler work. Active custom cursor and hero-particle system remain.
- Validated stored command-palette history before use and excluded editable controls from the slash shortcut.
- Reset frame time and scroll velocity on document visibility changes.
- Preserved wheel travel while introducing slower, time-based settling. Whole-page surface deformation applies during weighted wheel movement, with exact rest and native programmatic scrolling.
- Added ignore rules for test dependencies, reports and local environment files.
- Added production route and asset integrity checks, protected-content diff guard, and dedicated CI. Existing browser and visual suites remain unchanged except targeted new scroll regression assertions.

## Protection and pending work

No project records, approved media, avatar source, worlds, companion or case-study files were intentionally deleted or moved. Keep legacy fallback code where reachability is uncertain. Existing route and responsive tests should be run before more invasive file splits or CSS pruning.

The initial scroll-fix CI revision `5c66fea` passed model tests, static build and scroll benchmark but failed the browser assertion that stretch must return to rest. A finite velocity deadband and exact reset were added afterward. Consult the latest CI run, rather than treating this historical result as a pass for later revisions.

The editing environment could fetch source files through the GitHub connector but could not clone the full repository or run a local production browser. GitHub Actions is the build/browser verification environment. Do not claim a completed visual or security audit until those checks and any remaining manual review are complete.
