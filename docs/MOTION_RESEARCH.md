# Motion architecture research and decisions

## References
- [Lenis](https://github.com/darkroomengineering/lenis) — elapsed-time interpolation, normalized wheel input and a shared RAF. FieldWeightedScroll already implements normalization and time-based settling. Retain its authored 135ms easing rather than introducing a second smooth-scroll layer.
- [FastDOM](https://github.com/wilsonpage/fastdom) — read-before-write batching. FieldFrame centralizes on-demand main, cursor, atlas/world and magnetic-control frame requests. Magnetic geometry is cached while stable and invalidated on scroll or resize. This is an incremental migration, not a claim that all forced layouts have been eliminated.
- [Barba](https://barba.js.org/docs/advanced/transitions/) — prepare incoming resources before entry. Warm only the real lead case image on pointer/focus intent, limited to four retained images; skip metered/slow connections. Prebuild reconstruction masks before case-to-case navigation where intent is known. Existing native snapshot transitions, route history and timing remain.
- [ScrollTimeline](https://github.com/flackr/scroll-timeline) / [Chrome guidance](https://developer.chrome.com/docs/css-ui/scroll-driven-animations/) — delegate reading-progress indicators to a native scroll timeline when supported, retain JS fallback.
- [Rendering performance](https://web.dev/articles/rendering-performance) — inspect the full render pipeline, not just script duration.

## Verification
The build tests scheduler ordering, cancellation, idle shutdown and simulated 60/120/144Hz frame delivery. The browser audit measures idle, pointer and scroll phases, frame percentiles, long tasks, and Chrome layout/style/script/task costs. The actual monitor refresh rate and GPU determine delivered FPS; simulated ticks are not evidence of 120 FPS. No new third-party runtime dependency is needed. Preserve the full visual quality and existing transition designs per PERFORMANCE_QUALITY.md.
