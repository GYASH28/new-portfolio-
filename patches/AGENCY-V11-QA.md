# V11 — agency-grade portfolio foundation

Adds a shared editorial system, service offering and service route, computed archive and case-study proof, case-study evidence and workflow summaries, revised hero proposition, navigation, responsive menu, contact brief form, email draft fallback, footer, about background, archive sorting, 404, canonical tags, Open Graph, JSON-LD, sitemap and robots. The existing Hangar, seven case-study stories and captures, and portrait remain in place. Proof numbers come from the actual archive and case-study metadata, not usage or revenue estimates. Live status labels are as documented in the source, not externally revalidated.

## QA
Local static build passed. Isolated Chromium rendering of six page types at 1440x900 and 390x844: 12/12 checks passed for the new component bounds and form availability; no reported JS errors. Mobile menu open/Escape close, FAQ, invalid and valid form validation, and honeypot checked. A light-section contrast regression was found visually and corrected. Chromium navigation blocked by policy; the tests embed the production markup, CSS and original images, but do not execute the complete original page-specific runtime. No live-site end-to-end QA or Lighthouse measurements. Hangar is retained, not re-certified in this release. No external form provider configured: explicit mailto draft only. Provider mode accepts a public endpoint from PORTFOLIO_FORM_ENDPOINT; server-side anti-abuse and delivery must be configured and tested before enabling. 

## Data required
In agency-build.cjs cfg: testimonials (real quote/name/role/business), metrics (verified outcome), pricing, bookingUrl, whatsappUrl, resumeUrl, now, responseTime. These optional slots are not exposed on the site while absent. Some are reserved config fields and need corresponding rendering once supplied. SITE_URL defaults to the current Render URL; set at build for a future primary domain. No fabricated metrics or placeholder links.

## Scope
This is a substantial upgrade foundation, not a claim that the entire 10/10 brief is complete. Full site visual/keyboard/scroll audit, Lighthouse, advanced case-study gallery, sticky facts, complete per-project outcome strip, and real inquiry delivery are outstanding.
