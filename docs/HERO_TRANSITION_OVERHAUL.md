# Cinematic sky passage

This change replaces the rejected gradient-only transition with six generated transparent art layers: cirrus sunset, horizon, golden cloud bank, bird flock, foreground cloud ribbon, and mist veil. Only two dense clouds; each plane travels and fades on its own scroll curve. Original hero, pacing, cursor, sound engine, other routes and artwork remain unchanged.

## Asset quality
All six 2172×724 original PNGs were exported as WebP quality 90 with alpha quality 100 and compared after decoding. Alpha channels match exactly; composite SSIM on dark and cream backgrounds ranges from 0.98366 to 0.99943. RGB is near-lossless, not bit-identical. Original PNG total 8,780,216 bytes; delivered WebP total 2,242,376 bytes. Build verifies each SHA-256. Texture downloads are deferred until load/idle or the approach to the transition; never on every scroll. Native timeline and fallback use the same transform/opacity choreography. No live blur or masks.

## Sound
Forward: [quick woosh — florianreichelt](https://freesound.org/people/florianreichelt/sounds/683101/), CC0. Reverse: [swoosh — Halgrimm](https://freesound.org/people/Halgrimm/sounds/169867/), CC0. The exact local Ogg files were retrieved from the [motion-graphics CC0 collection](https://github.com/Barty-Bart/motion-graphics/blob/main/skills/sound-effects/LICENSES.md), checksummed and added to the existing cue manifest. Original PCM cloud cues remain as a codec fallback. Sound triggers once on trusted scroll intent crossing the approach threshold, with rearm boundaries and a cooldown. No autoplay or repeated scroll noise.

## Verification
Build and unit tests verify image bytes, six-layer poses, reverse scroll, pause and audio source checks. Browser tests sample actual native and fallback transforms and require all six textures decoded. Actual 120 Hz frame rate and final listening/visual inspection require measured browser evidence; not certified by this document.

## Grand-opening correction
Replace deferred background-image gating with six actual eager image elements; decoding status is diagnostic only. Extend the pinned hold to 73svh; hold the full sky composition through the first reveal phase. Source a deep 4s Swoosh (Shinplaster, CC0) and Dramatic Hit (qubodup, CC0) from the same documented library. Sweep playback rate .80 (nominal 5s), reverse .90, separate softened impact at reveal. Gain envelopes ramp in and release, existing mute and intent checks remain. No changes to any other cue. Real visual and listening verification still required.
