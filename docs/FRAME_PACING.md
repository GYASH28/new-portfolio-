# Frame pacing follow-up

The goal is smooth scrolling and pointer response on the existing Field Notes design. I profiled the live build on hardware-accelerated Chrome with an Intel HD Graphics 530. The active monitor runs at 59.96 Hz. The comparison measures callback intervals and synchronous work. It cannot show what a 120 Hz display presents.

The local candidate reads paper-cursor geometry before CSS updates, keeps cursor annotations aligned without repeated full-document hit testing during scroll, scopes elasticity writes to moving artwork, and avoids restarting the launcher avatar while it is hidden. It keeps the same wheel settling model, document scroll distance, cursor pose, cloud sequence, artwork and companion atlas.

Two runs per build were interleaved at 1440×900 with the same wall-clock scene poses. These are median values of per-run p95 callback intervals in milliseconds.

| Scene | Live build → test build |
| --- | ---: |
| Pointer | 83.4 → 108.3 |
| Cloud | 116.6 → 91.6 |
| Exhibition | 91.7 → 125.0 |
| Projects | 141.7 → 108.3 |

The native-wheel experiment lowered some main-thread costs but increased tail intervals across the tested scroll scenes, so the local candidate uses the existing wheel model. The follow-up shows some reduced work and mixed frame pacing. The independent preview remains on the previous build. The test build remains available locally at port 4182.

The final candidate passed the static build, repository integrity, and the representative motion walkthrough. The cursor hotspot was exactly 660×427 px at the recorded checkpoint, and no page exceptions were observed during the walkthrough. A capable 120 Hz display is required to verify an 8.33 ms presentation cadence. [Chrome long animation frame diagnostics](https://developer.chrome.com/docs/web-platform/long-animation-frames)
