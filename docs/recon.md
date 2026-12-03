# Recon — source audit, 2026-12-03
Baseline commit on main: e45431af37c0b593829ff9796ae70dc93771550c.
Read via GitHub connector: app.js (72,246 characters), data.js (34,545), styles.css (116,225), immersive.css (34,894), index.html, build.sh, build-routes.cjs, README.md and render.yaml. Direct git clone failed DNS resolution; complete local site and real baseline screenshots unavailable. Gate 0 NOT passed.
Architecture: data.js PROJECTS/ASSETS -> app.js render -> main, real HTML path + legacy hash handling. Main auto-deploys to Render. app.js owns route, filter, motionY, velocity, RAF, layout cache, pointer, hero canvas, typography, mosaic, trails, archive, palette, deck and assistant. Existing 85/115 ms damping and 105/115/245vh pins retained. CSS has ordered base layers plus unlayered immersive overrides. Fonts: Display 800, News italic, Sans variable, Mono (local woff2). Hardcoded build routes drift risk.
13 projects: web 5, education 4, engineering 2, AI 2. Missing images: ABTalks Redesign, Yash Ganesh Portfolio, ExamVerse, College Web Design Assignment, BRACE Brain. Keep college assignment in engineering pending owner decision.
# Audit
1. World hub repeats same portal composition; world pages repeat alternating project rows. No spatial travel, independent depth or station camera.
2. Existing scroll engine is live but sticky geometry and per-scene progress must be measured in browser. No performance claims possible yet.
3. Real document routes exist; original mosaic functions remain but normal navigation uses document transitions. Shared scene transitions need dedicated integration.
4. Build hardcodes slugs; no-JS fallback only provides contact links. README incorrectly describes redirects.
5. Existing controls and source evidence must remain intact. No screenshots or metrics fabricated.
