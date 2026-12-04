# Authoring a scene
Project truth lives in data.js; add records there, not duplicated in scene templates. build-routes derives project slugs. src/worlds.js defines scene labels, normalized object positions and specimen illustrations, src/worlds.css controls five depth planes. Add position entries matching the project's category order. Images must be real captures; use a named specimen and explicit illustration label for missing captures. Use real anchors to /project/<slug>/ and /world/<group>/. Keep reduced-motion static layout, keyboard station buttons, and test mobile widths. Never add a new project or claim without evidence.

## Projects exhibition artwork

Each world uses a miniature set modeled in `art/worlds/`. The scenes share an orthographic camera and area lights. Wood and drafting tools frame BrayroAI in Products. A sage worktop, open notebook and desk lamp frame Lernio in Learning. A machined workbench carries CircuitForge and a populated circuit board in Engineering. A refractive glass sphere sits in front of the B.R.A.C.E. workspace in AI.

The four source captures come from existing records in `assets/img/`. The renderer fits the full capture to each screen surface. Inside each world the project stops use the original captures from `data.js`. Keep the explicit specimen label for records without a capture.

Install POV-Ray 3.7 and Pillow to regenerate the artwork with `python3 scripts/render-worlds.py`. Use `--scene web`, `education`, `engineering` or `ai` to render one room. The `--renderer` and `--includes` flags support a standalone POV-Ray installation. The output is a 1240 × 878 poster and two registered WebP passes per room. Build the site with `bash build.sh` after regeneration.
