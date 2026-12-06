# Field Notes — quality and performance contract

This is a standing requirement for future portfolio changes: **never trade visual quality for a higher reported frame rate**.

- Preserve authored composition, original high-resolution artwork, paper grain, halftones, shadows, typography, responsive proportions, navigation, cursor interactions, sound design and cinematic scroll choreography.
- Prefer compositing, cached geometry, localized style writes, idle suspension, offscreen culling and lossless asset handling. Pause only effects that cannot currently be seen. Do not introduce a permanent reduced-detail mode to meet a benchmark.
- Target 120 Hz display pacing (8.33 ms/frame) on capable devices. Match the real display cadence; never force a 60 Hz cap or claim a guaranteed minimum across arbitrary hardware.
- Keep reduced-motion preferences, keyboard access, touch usability and native text-entry behavior.
- Before release: build, runtime regressions, route and viewport tests, Chromium/Firefox/WebKit checks, screenshot comparisons of the complete hero and all major scenes, and independent frame-timing measurements for idle, pointer motion, scroll and route transitions.
- Report median and p95 frame intervals, dropped frames, long tasks and main-thread work separately. CI on a 60 Hz virtual display cannot certify 120 FPS. Test on a real 120 Hz or faster display before certifying that target.
- If either quality or performance fails, the release is not certified. Keep the independent preview separate from production until the owner approves promotion.
