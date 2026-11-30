# BRAYROAI craft audit — release 2
Source: uploaded Interface Craft Handbook v1.0, UI-001–UI-100.
Baseline: recovered production archive, 13 HTML routes (including three redirects). Inspected original shared CSS, edition CSS/JS, and representative HTML. Chromium navigation was blocked by environment policy. No visual or accessibility conformance claim.

| Rule IDs | Severity | Evidence / fix | Verification |
|---|---|---|---|
| UI-001,004,007,099 | P2 | Dock outer/inner radii inherited identical pills; shared inset geometry and 44px targets. | Source; browser unverified |
| UI-033,038,085 | P1 | Translucent gradients over changing scene backgrounds; opaque surfaces, high-contrast text, consistent states. | Source; composited contrast unverified |
| UI-024,025,027,028,029 | P2 | Very tight display leading and inconsistent prose measure; targeted editorial typography. | Source; visual unverified |
| UI-054,055,087 | P1 | Small mobile labels and tight focus surroundings; visible focus treatment and target sizes. | Source; keyboard unverified |
| UI-081,082,084 | P1 | Mobile dock packed into single header row and .86rem filter fields; wrap header and use 16px inputs. | Source; viewport unverified |
| UI-089 | P1 | edition.css overrides reduced-motion hero from 100svh to 245/215svh; restored motion media query. | Source; runtime unverified |
| UI-090 | P1 | edition.js inserted fixed shortcut over page content; removed overlay, retained existing project navigation. | Source; runtime unverified |
| UI-097 | P2 | Scroll progress work continued with reduced motion; skips hidden/reduced-motion states and cancels obsolete frame. | JS syntax check in build; runtime unverified |

The remaining rules are unverified unless inapplicable by feature (authentication, payment, destructive actions, data tables and charts not part of this static portfolio). All original media and project copy preserved. Full keyboard, mobile, browser, visual, animation and external contact verification remains a release risk.
