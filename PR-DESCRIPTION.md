# Field Notes: cinematic upgrade preview

**Base:** main / existing Field Notes. **Review branch:** `feat/cinematic-upgrade`.

## What changed
Phase 1 footer/safety fixes, route choreography and inspectable slow motion, full-session intro and replay, full-screen Interview Mode, 13 case-study routes, command/search and archive interactions, SEO prerender and review CI. Original avatar files and clip renderer are unchanged. Project evidence gaps remain explicit in the UI and in `NEEDS_INPUT.md`.

## Verification
See `AUDIT.md`, `docs/verification.md` and the separate review evidence pack. Chromium browser suites and footer geometry passed. Render builds the branch on a separate static preview; production remains on main.

## Before a production merge
Resolve measured LCP, CLS and frame-pacing misses. Verify later Safari/Firefox results, field INP, and keyboard/contrast in real devices. Contact is a draft until a live delivery endpoint is supplied. Voice input and full immutable CDN filename/header migration were not implemented. Do not confuse preview noindex with a production SEO issue.
