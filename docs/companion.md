# Field Notes companion

## Current state before the upgrade

The starting point was the cinematic portfolio at `d48a262` with the Projects exhibit applied at `4fbd513`. The guide already had a modal interview, page context, an avatar atlas, a tips toggle and a local answer function. The single-pass intent checks confused the purpose of Lernio with its stack, a shop enquiry with one project's technology, and a React question with a project introduction. In the ten handoff scenarios, only the CircuitForge design answer already matched the requested outcome. Baseline replies and launcher and panel screenshots were captured on the Blueprint and Paper themes at 390 and 1440 pixels.

## Local answers and the guide tools

- `src/guide-engine.mjs` normalizes the question, matches project aliases, scores intents and retrieves exact record fields. Comparison and recommendation data use the same records. The cold technology index is built when the browser is idle. The guide shows excerpts and source links, and missing details get an email-draft link using the existing contact address.
- `src/guide-card.mjs` renders answer cards and tables with DOM text nodes. Change the display order for a lens in the project-card composer. To support a new request, add a scored intent and a fixture in `tests/guide-queries.json`. Add a technology or alias only when a published record supports it.
- `src/guide-actions.mjs` uses the site's router, gallery and station controls. A visible announcement precedes a movement by 1.2 seconds, with an immediate announced path when motion is disabled. Cancel and Escape end pending actions. The browser history and a temporary return control restore the starting point.
- `src/guide-tours.mjs` derives its stops from the catalog. To add a tour, define its selection rule and an engine mapping, then add a deterministic test. The route and tour controls share the same action protocol.
- `src/guide-tools.mjs` loads on demand for the compare bench and visitor dossier. The dossier prints from a one-page layout. The guide's default build reads only the published records and owner copy, and its questions are processed on the device.
- `src/guide-copy.mjs` holds the greeting, hint and action copy. Add a contextual greeting with the same `when` value as its group and a unique ID. Keep greetings within 18 words and nudges within 14. The Marathi, Hindi and Namaskar variants carry `needsReview` for owner review.
- `src/guide-recs.mjs` selects page suggestions using published evidence, local visits and relevance. Give each suggestion a readable reason. `src/guide-nudges.mjs` enforces the session budget, route budget, cooldown and dismissal limits.

## Browser storage

| Key | Store | Contents |
| --- | --- | --- |
| `fn-guide-v3` | Session | Up to 24 entries, last project, comparison, audience and lens |
| `fn-companion-tips` | Session | Tips preference |
| `fn-guide-nudges-v1` | Session | Nudge count, last nudge time, dismissals and idle reaction |
| `fn-passport-v1` | Local after opt-in | Seen project slugs and completed tour IDs |
| `fn-guide-lang` | Local after selection | Greeting language |

Forget me clears the companion keys, including the retired conversation key. When browser storage is blocked, the guide uses in-memory state. The passport records no names, contact details or question text.

## Character and optional expression pack

The approved artwork, atlas and player match the starting revision byte for byte. The fallback uses the original sequence with surrounding UI reactions. The avatar loads its atlas on opening the guide or on fine-pointer hover and focus.

The build checks for the twenty required files in `assets/guide-expressions/assets/` plus `avatar.mjs` and `avatar-motion.css`. The optional module may export `createGuideAvatar({canvas,status,widget})` returning the existing open, close, submitted, received, failed and preference methods, with an optional play method. The guide only loads a complete pack on demand with motion enabled. The test injects a mock adapter via intercepted requests. The owner's actual pack and its API still need verification.

## Local verification

`node tests/guide-engine.test.mjs` runs 92 questions and checks the recommendation, tour and nudge rules. Build with `bash build.sh`, serve `site/`, then run `node tests/guide-ui.mjs` with Playwright. Set `TEST_URL` for an alternate preview URL and `GUIDE_CAPTURE_DIR` for screenshots. The broad portfolio regression is `node tests/run.mjs`.

The preview is available on port 4174. Review the expression pack, localized strings and contact address before enabling any additional integrations. A future preview deploy can use this branch, with fresh browser and performance checks before merging. GitHub main was at `b7f80ea` during verification. Production promotion and any restoration of that branch require a separate review.

| Check | Target | Local result |
| --- | --- | --- |
| Handoff scenarios | 10/10 | 10/10 |
| Question fixtures | At least 95% | 92/92 |
| Answer latency, Node p95 | At most 5 ms | 0.73–1.53 ms |
| First-load JavaScript, compressed | At most 25 KB | About 25 KB including the avatar player |
| Technology index, browser with 4× CPU emulation | At most 15 ms | 10.7 ms |
| Long tasks during the home scroll sample | Zero over 50 ms | Zero with the guide enabled, and zero in the control sample |
| Projects scroll frame interval, Chromium p95 | Sample | 16.7 ms at 1440 × 900 |

The timings are single local browser and Node samples. The phone sample used CPU emulation. Chromium checked the full guide journey, phone layout from 360 to 430 pixels, blocked browser storage, reduced motion and the one-page A4 print. The Blueprint and Paper panels at 390 and 1440 pixels had no axe violations in the sampled checks on Chromium and WebKit. Both engines also checked the AI-world action and history return.
