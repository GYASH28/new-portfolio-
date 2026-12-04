# Cinematic upgrade phases 0–1 (review checkpoint)

Base: `feat/transitions-and-case-studies` at `7dbbfb1`. Candidate: `feat/cinematic-upgrade`.

## Changes
Captured the baseline; fixed the footer/dock geometry, gallery/palette runtime errors, world station selection, and sampled accessibility issues. Kept the approved original avatar assets and clip source byte-identical.

## Evidence
See `AUDIT.md`, `docs/verification.md`, before/after screenshots, Lighthouse reports and SHA-256 proof. The footer geometry matrix and Chromium suites passed.

## Risks / not part of this checkpoint
Rendering performance and full cross-browser QA are still open. This branch is not a release candidate. The brand-new transitions, opening sequence, Interview Mode, broader content and performance phases, and real contact delivery were not started here. No remote branch, PR, or deployment was created.
