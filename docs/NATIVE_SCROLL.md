# Scroll rendering and weighted wheel input

Desktop wheel input uses the original weighted scroll engine, with its original easing, travel distance, and artwork elasticity. The cloud banks use the same position and opacity curves on a browser scroll timeline, with a JavaScript fallback. Projects writes its motion variables directly to the parallax plane.

The historical [Chrome traces](verification-artifacts/audio-performance/native-scroll-trace-summary.json) compared the earlier preview at `2fcf1f4` with a native-wheel experiment. Their measurements apply to those two builds, before the weighted engine was restored.

`node tests/native-scroll-browser.mjs` exercises weighted wheel travel in both directions, reduced motion, and matching cloud positions and opacity through ten forward and reverse checkpoints. It expects a production build served at `http://127.0.0.1:4182` by default. Set `TEST_URL` to check another build, or `TEST_BROWSERS` to select engines.
